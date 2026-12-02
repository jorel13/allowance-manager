// main.js
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const defaultMenu = require('electron-default-menu');  // Import the default menu helper
const path = require('path');
const fs = require('fs');
// Use Electron's userData directory for transactions.csv in production, __dirname in dev
// For Windows the path ends up being something like:
// C:\Users\<username>\AppData\Roaming\allowance-manager\transactions.csv
const defaultCsvPath = path.join(__dirname, 'transactions.csv');
const csvFilePath = app.isPackaged
    ? path.join(app.getPath('userData'), 'transactions.csv')
    : defaultCsvPath;
const { addTransaction } = require('./transactionmanager');
const { getAge, getMissingAllowanceFridays } = require('./allowance');

// Use the userData directory for config.json in production, __dirname in dev.
// config.json is not committed; on first run it is created from the bundled
// config.example.json (read-only inside app.asar when packaged).
const exampleConfigPath = path.join(__dirname, 'config.example.json');
const configFilePath = app.isPackaged
    ? path.join(app.getPath('userData'), 'config.json')
    : path.join(__dirname, 'config.json');

function loadConfig() {
    if (!fs.existsSync(configFilePath)) {
        fs.mkdirSync(path.dirname(configFilePath), { recursive: true });
        fs.writeFileSync(configFilePath, fs.readFileSync(exampleConfigPath, 'utf8'), 'utf8');
    }
    return JSON.parse(fs.readFileSync(configFilePath, 'utf8'));
}

// Load children configuration
let config = loadConfig();
let mainWindow = null;

/* ------------------ Helper Functions ------------------ */

// Get the dates of every recorded "Weekly Allowance" transaction for a specific child.
function getWeeklyAllowanceDates(childName) {
    if (!fs.existsSync(csvFilePath)) {
        return [];
    }
    const lines = fs.readFileSync(csvFilePath, 'utf8').split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return []; // Only a header exists.

    const header = lines[0].split(',').map(h => h.trim());
    const dateIndex = header.indexOf("Date");
    const childIndex = header.indexOf("Child");
    const typeIndex = header.indexOf("Type");

    const dates = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',');
        if (cols.length <= typeIndex) continue;
        if (cols[typeIndex].trim() === "Weekly Allowance" && cols[childIndex].trim() === childName) {
            dates.push(new Date(cols[dateIndex].trim()));
        }
    }
    return dates;
}

/* ------------------ Catch-up Allowances Function ------------------ */

// When the app starts (or the config changes), add any missing weekly allowance transactions:
// Fridays after the last recorded allowance, and Fridays between the allowance start date
// and the first recorded allowance (for when the start date is moved earlier).
async function catchupAllowances() {
    const today = new Date();

    for (let child of config.children) {
        const childName = child.name;
        const birthdate = new Date(child.birthdate);
        // Use a configured allowanceStartDate if provided (otherwise default to birthdate).
        const allowanceStart = child.allowanceStartDate ? new Date(child.allowanceStartDate) : birthdate;

        const fridays = getMissingAllowanceFridays(allowanceStart, getWeeklyAllowanceDates(childName), today);
        for (const friday of fridays) {
            const age = getAge(birthdate, friday);
            const transaction = {
                id: crypto.randomUUID(),
                date: friday.toISOString(),
                child: childName,
                type: 'Weekly Allowance',
                amount: age / 2, // Weekly allowance = (age ÷ 2).
                note: `Allowance for ${childName} (age ${age})`
            };
            try {
                await addTransaction(transaction, csvFilePath);
                console.log(`Added allowance for ${childName} on ${friday.toISOString()}`);
            } catch (err) {
                console.error(`Error adding allowance for ${childName} on ${friday.toISOString()}:`, err);
            }
        }
    }
}

/* ------------------ Electron App Setup ------------------ */

function createWindow() {
    const win = mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            // For simplicity in this example, enable Node integration.
            nodeIntegration: true,
            contextIsolation: false
        },
        // For Windows (and Linux), the icon property will be used.
        icon: path.join(__dirname, 'build', 'icon.ico')
    });
    win.loadFile("index.html");
    
    // Send the CSV file path to the renderer once the window is ready
    win.webContents.on('did-finish-load', () => {
        win.webContents.send('csv-file-path', csvFilePath);
    });
}

// --- Create a Config Editor Window ---
function createConfigEditorWindow() {
    const editorWindow = new BrowserWindow({
        width: 600,
        height: 400,
        title: 'Edit Config',
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });
    editorWindow.loadFile('config-editor.html');
}



app.whenReady().then(async () => {
    // --- Build an application menu with an "Edit Config" option ---
    const fileMenuTemplate = {
        label: 'File',
        submenu: [
            {
                label: 'Edit Config',
                click() {
                    createConfigEditorWindow();
                }
            },
            { role: 'quit' }
        ]
    };

    // Get the default menu template for the current platform.
    const menuTemplate = defaultMenu(app, BrowserWindow);
    menuTemplate.splice(0, 0, fileMenuTemplate);

    // Set the application menu using the modified template.
    Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));

    await catchupAllowances();
    createWindow();

    app.on("activate", function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// Handle ad hoc transaction requests from the renderer.
ipcMain.on("add-custom-transaction", (event, transaction) => {
    // Use the provided date if available.
    if (transaction.date) {
        let userDate = new Date(transaction.date);
        if (isNaN(userDate.getTime())) {
            userDate = new Date();
        }
        transaction.date = userDate.toISOString();
    } else {
        transaction.date = new Date().toISOString();
    }

    // Enforce amount sign based on transaction type.
    // For Expense and Payout, the amount is negative;
    // for Income, the amount is kept positive.
    if ((transaction.type === "Expense" || transaction.type === "Payout") && transaction.amount > 0) {
        transaction.amount = -Math.abs(transaction.amount);
    } else if (transaction.type === "Income" && transaction.amount < 0) {
        transaction.amount = Math.abs(transaction.amount);
    }

    addTransaction(transaction, csvFilePath)
        .then(() => {
            event.reply("transaction-added", "Transaction successfully added!");
        })
        .catch((err) => {
            event.reply("transaction-added", "Error adding transaction: " + err);
        });
});

// Handle transaction deletion requests from the renderer.
ipcMain.on("delete-transaction", (event, transactionId) => {
    if (!fs.existsSync(csvFilePath)) {
        event.reply("transaction-deleted", "No transactions file found.");
        return;
    }
    fs.readFile(csvFilePath, "utf8", (err, data) => {
        if (err) {
            event.reply("transaction-deleted", "Error reading transactions: " + err);
            return;
        }
        const lines = data.split("\n");
        const header = lines[0];
        const filtered = lines.filter((line, idx) => {
            if (idx === 0) return true; // keep header
            if (!line.trim()) return false;
            const cols = line.split(",");
            return cols[0] !== transactionId;
        });
        fs.writeFile(csvFilePath, filtered.join("\n"), "utf8", (err) => {
            if (err) {
                event.reply("transaction-deleted", "Error deleting transaction: " + err);
            } else {
                event.reply("transaction-deleted", "Transaction deleted successfully.");
            }
        });
    });
});

// Let renderer windows know where the editable config file lives.
ipcMain.on("get-config-path", (event) => {
    event.returnValue = configFilePath;
});

// Handle config updates by reloading the config file, catching up allowances
// for any new children, and reloading the main window so the UI picks them up.
ipcMain.on("config-update-successful", async () => {
    try {
        config = loadConfig();
    } catch (err) {
        console.error("Error reloading config:", err);
        return;
    }
    await catchupAllowances();
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.reload();
    }
});

app.on("window-all-closed", function () {
    if (process.platform !== "darwin") app.quit();
});