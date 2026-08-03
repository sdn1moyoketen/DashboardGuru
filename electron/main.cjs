const { registerAppIPC } = require("./ipc/app.cjs");
const { app, BrowserWindow } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

let server;
let win;

function createWindow() {

    win = new BrowserWindow({
        width: 1400,
        height: 900,
        autoHideMenuBar: true,
        webPreferences: {
    preload: path.join(__dirname, "preload.cjs"),
    contextIsolation: true,
    nodeIntegration: false
}
    });

    win.loadURL("http://127.0.0.1:3000");

}

const http = require("http");

function waitServer() {
    http.get("http://127.0.0.1:3000/api/health", () => {
        createWindow();
    }).on("error", () => {
        setTimeout(waitServer, 500);
    });
}

app.whenReady().then(() => {

    registerAppIPC();

    const isDev =
        process.env.NODE_ENV !== "production";

    if (isDev) {

        console.log("Mode Development");

        waitServer();

    } else {

        const serverFile = path.join(
            __dirname,
            "..",
            "dist",
            "server.cjs"
        );

        server = spawn(
            process.execPath,
            [serverFile]
        );

        server.stdout?.on("data", (data) => {

            const text = data.toString();

            console.log(text);

            if (text.includes("Server running")) {

                createWindow();

            }

        });

    }

});

app.on("window-all-closed", () => {

    if (server) {

        server.kill();

    }

    app.quit();

});