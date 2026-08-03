const { ipcMain, app, dialog, shell } = require("electron");

function registerAppIPC() {

    ipcMain.handle("app:getVersion", async () => {
        return app.getVersion();
    });

    ipcMain.handle("app:getName", async () => {
        return app.getName();
    });

    ipcMain.handle("app:getPlatform", async () => {
        return process.platform;
    });

    ipcMain.handle("app:ping", async () => {
        return {
            success: true,
            message: "Electron IPC Ready"
        };
    });

}

module.exports = {
    registerAppIPC
};
