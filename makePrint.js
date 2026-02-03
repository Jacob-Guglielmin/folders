"use strict";

const { mkdirSync, existsSync } = require("fs");

const symbolConversion = {
    " ": "11010",
    ",": "11011",
    ".": "11100",
    "!": "11101",
    "?": "11110",
    ":": "11111"
};

function execute() {
    let text = getText();

    if (existsSync('PRINT "' + text + '"')) {
        error("Folder already exists");
    } else {
        mkdirSync('PRINT "' + text + '"');
    }

    mkdirSync('PRINT "' + text + '"' + "/ARG1: PRINT");
    mkdirSync('PRINT "' + text + '"' + "/ARG1: PRINT/1");
    mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"');
    mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG1: LITERAL');
    mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG2: TEXT');
    mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG2: TEXT/1');
    mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG2: TEXT/2');
    mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG3: "' + text + '"');

    for (let i = 0; i < text.length; i++) {
        let num = (i + 1).toString();

        while (num.length < text.length.toString().length) {
            num = "0" + num;
        }

        mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG3: "' + text + '"/CHAR' + num + ': "' + text[i] + '"');

        let binary;

        if (/[A-Z]/.test(text[i])) {
            binary = (text[i].charCodeAt(0) - 65).toString(2);
            while (binary.length < 5) {
                binary = "0" + binary;
            }
        } else if (Object.keys(symbolConversion).includes(text[i])) {
            binary = symbolConversion[text[i]];
        } else {
            error("Unsupported character: " + text[i]);
        }

        let curValue = 16;
        for (let j = 0; j < 5; j++) {
            mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG3: "' + text + '"/CHAR' + num + ': "' + text[i] + '"/' + curValue);

            if (binary[j] == "1") {
                mkdirSync('PRINT "' + text + '"' + '/ARG2: "' + text + '"/ARG3: "' + text + '"/CHAR' + num + ': "' + text[i] + '"/' + curValue + "/1");
            }

            curValue /= 2;
        }
    }
}

function getText() {
    let text = process.argv[2];
    if (!text) {
        error("No text provided");
    }
    return text.toUpperCase();
}

function error(message) {
    console.log("ERROR: " + message);
    process.exit(1);
}

execute();
