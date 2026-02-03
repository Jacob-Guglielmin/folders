"use strict";

const { readdirSync, mkdirSync, existsSync } = require("fs");

function execute() {
    let base = getProgramBase();

    let newBase = base + " (obfuscated)";

    if (existsSync(newBase)) {
        error("Folder already exists");
    }

    mkdirSync(newBase);

    obfuscate(base, newBase);
}

function obfuscate(folderPath, newPath) {
    let subfolders = getSubfolders(folderPath);

    for (let subfolder = 0; subfolder < subfolders.length; subfolder++) {
        let newFolder = (subfolder + 1).toString(16);
        while (newFolder.length < subfolders.length.toString(16).length) {
            newFolder = "0" + newFolder;
        }
        newFolder = newPath + "/" + newFolder;
        mkdirSync(newFolder);
        obfuscate(folderPath + "/" + subfolders[subfolder], newFolder);
    }
}

function getSubfolders(folder) {
    let subfolders = [];
    let files = readdirSync(folder, {
        withFileTypes: true
    });
    for (let file of files) {
        if (file.isDirectory()) {
            subfolders.push(file.name);
        }
    }

    if (subfolders.every((subfolder) => parseInt(subfolder).toString() === subfolder)) {
        subfolders.sort((a, b) => parseInt(a) - parseInt(b));
    } else {
        subfolders.sort((a, b) => {
            a = a.toUpperCase();
            b = b.toUpperCase();
            for (let i = 0; i < a.length && i < b.length; i++) {
                let charCodeA, charCodeB;
                if (/[A-Z]/.test(a[i])) {
                    charCodeA = a.charCodeAt(i) + 1000;
                } else if (/\d/.test(a[i])) {
                    charCodeA = a.charCodeAt(i);
                } else {
                    charCodeA = a.charCodeAt(i) - 1000;
                }

                if (/[A-Z]/.test(b[i])) {
                    charCodeB = b.charCodeAt(i) + 1000;
                } else if (/\d/.test(b[i])) {
                    charCodeB = b.charCodeAt(i);
                } else {
                    charCodeB = b.charCodeAt(i) - 1000;
                }

                if (charCodeA != charCodeB) {
                    return charCodeA - charCodeB;
                }
            }

            return a.length - b.length;
        });
    }

    return subfolders;
}

function getProgramBase() {
    let programBase = process.argv[2];
    if (!programBase) {
        error("No program base specified");
    }
    if (!existsSync(programBase)) {
        error("Program base does not exist");
    }
    return programBase;
}

function error(message) {
    console.log("ERROR: " + message);
    process.exit(1);
}

execute();
