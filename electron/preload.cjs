const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {

    login: (username, password) =>
        ipcRenderer.invoke("auth:login", username, password),

    logout: () =>
        ipcRenderer.invoke("auth:logout"),

    getVersion: () =>
        ipcRenderer.invoke("app:getVersion"),

    getName: () =>
        ipcRenderer.invoke("app:getName"),

    getPlatform: () =>
        ipcRenderer.invoke("app:getPlatform"),

    ping: () =>
        ipcRenderer.invoke("app:ping")

});