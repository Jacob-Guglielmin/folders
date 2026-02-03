"use strict";

const { readdirSync, existsSync } = require("fs");

const symbolConversion = {
    26: " ",
    27: ",",
    28: ".",
    29: "!",
    30: "?",
    31: ":"
};

let variables = {};

function execute(base) {
    let subfolders = getSubfolders(base);

    for (let command of subfolders) {
        executeFolder(base + "/" + command);
    }
}

function executeFolder(path) {
    let subfolders = getSubfolders(path);

    if (subfolders.length == 0) {
        error("Unexpected empty folder at path " + path);
    }

    let commandType = getSubfolders(path + "/" + subfolders[0]).length;

    switch (commandType) {
        case 0:
            //No subfolders: IF
            if (subfolders.length != 3 && subfolders.length != 4) {
                error("Expected 3 or 4 arguments for IF expression at path " + path + ", got " + subfolders.length);
            }

            let condition = evaluateExpression(path + "/" + subfolders[1]);

            if (typeof condition != "boolean") {
                error("Expected to find a boolean expression at path " + path + "/" + subfolders[1]);
            }

            if (condition) {
                execute(path + "/" + subfolders[2]);
            } else if (subfolders.length == 4) {
                execute(path + "/" + subfolders[3]);
            }
            break;

        case 1:
            //One subfolder: PRINT
            if (subfolders.length != 2) {
                error("Expected 2 arguments for PRINT command at path " + path + ", got " + subfolders.length);
            }
            console.log(evaluateExpression(path + "/" + subfolders[1]));
            break;

        case 2:
            //Two subfolders: SET
            if (subfolders.length != 3) {
                error("Expected 3 arguments for SET command at path " + path + ", got " + subfolders.length);
            }
            variables[getSubfolders(path + "/" + subfolders[1]).length] = evaluateExpression(path + "/" + subfolders[2]);
            break;

        case 3:
            //Three subfolders: WHILE
            if (subfolders.length != 3) {
                error("Expected 3 arguments for WHILE command at path " + path + ", got " + subfolders.length);
            }

            while (true) {
                let loopCondition = evaluateExpression(path + "/" + subfolders[1]);
                if (typeof loopCondition != "boolean") {
                    error("Expected to find a boolean expression at path " + path + "/" + subfolders[1]);
                    break;
                }

                if (!loopCondition) {
                    break;
                }

                execute(path + "/" + subfolders[2]);
            }
            break;

        default:
            error("Folder at path " + path + " with " + commandType + " subfolders does not appear to be a valid command");
            break;
    }
}

function evaluateExpression(path) {
    let subfolders = getSubfolders(path);

    if (subfolders.length == 0) {
        error("Unexpected empty folder at path " + path);
    }

    let expressionType = getSubfolders(path + "/" + subfolders[0]).length;

    switch (expressionType) {
        case 0:
            //No subfolders: LITERAL
            if (subfolders.length != 3) {
                error("Expected 3 arguments for LITERAL expression at path " + path + ", got " + subfolders.length);
            }

            let dataType = getSubfolders(path + "/" + subfolders[1]).length;

            switch (dataType) {
                case 0:
                    //No subfolders: BOOLEAN
                    return getSubfolders(path + "/" + subfolders[2]).length > 0;

                case 1:
                    //One subfolder: NUMERIC
                    let value = 0;

                    let valueFolders = getSubfolders(path + "/" + subfolders[2]);

                    let curValue = 1;
                    for (let valueFolder of valueFolders) {
                        if (getSubfolders(path + "/" + subfolders[2] + "/" + valueFolder).length > 0) {
                            value += curValue;
                        }
                        curValue *= 2;
                    }

                    return value;

                case 2:
                    //Two subfolders: TEXT
                    let text = "";

                    let characters = getSubfolders(path + "/" + subfolders[2]);

                    for (let character of characters) {
                        let value = 0;

                        let valueFolders = getSubfolders(path + "/" + subfolders[2] + "/" + character);

                        let curValue = 1;
                        for (let valueFolder of valueFolders) {
                            if (getSubfolders(path + "/" + subfolders[2] + "/" + character + "/" + valueFolder).length > 0) {
                                value += curValue;
                            }
                            curValue *= 2;
                        }

                        if (value < 25) {
                            text += String.fromCharCode(value + 65);
                        } else {
                            text += symbolConversion[value];
                        }
                    }

                    return text;

                default:
                    error("Folder at path " + (path + "/" + subfolders[1]) + " with " + dataType + " subfolders does not appear to be a valid data type");
                    break;
            }
            break;

        case 1:
            //One subfolder: VARIABLE
            if (subfolders.length != 2) {
                error("Expected 2 arguments for VARIABLE expression at path " + path + ", got " + subfolders.length);
            }

            let variable = getSubfolders(path + "/" + subfolders[1]).length;

            if (variables[variable] == undefined) {
                error("Variable " + variable + " does not exist");
            }

            return variables[variable];

        case 2:
            //Two subfolders: EQUALITY
            if (subfolders.length != 3) {
                error("Expected 3 arguments for EQUALITY expression at path " + path + ", got " + subfolders.length);
            }

            return evaluateExpression(path + "/" + subfolders[1]) === evaluateExpression(path + "/" + subfolders[2]);

        case 3:
            //Three subfolders: ADDITION
            if (subfolders.length != 3) {
                error("Expected 3 arguments for ADDITION expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "number" || typeof evaluateExpression(path + "/" + subfolders[2]) != "number") {
                error("Expected to find a numeric expression at path " + path + "/" + subfolders[1] + " and " + path + "/" + subfolders[2]);
            }

            return evaluateExpression(path + "/" + subfolders[1]) + evaluateExpression(path + "/" + subfolders[2]);

        case 4:
            //Four subfolders: SUBTRACTION
            if (subfolders.length != 3) {
                error("Expected 3 arguments for SUBTRACTION expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "number" || typeof evaluateExpression(path + "/" + subfolders[2]) != "number") {
                error("Expected to find a numeric expression at path " + path + "/" + subfolders[1] + " and " + path + "/" + subfolders[2]);
            }

            return evaluateExpression(path + "/" + subfolders[1]) - evaluateExpression(path + "/" + subfolders[2]);

        case 5:
            //Five subfolders: MULTIPLICATION
            if (subfolders.length != 3) {
                error("Expected 3 arguments for MULTIPLICATION expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "number" || typeof evaluateExpression(path + "/" + subfolders[2]) != "number") {
                error("Expected to find a numeric expression at path " + path + "/" + subfolders[1] + " and " + path + "/" + subfolders[2]);
            }

            return evaluateExpression(path + "/" + subfolders[1]) * evaluateExpression(path + "/" + subfolders[2]);

        case 6:
            //Six subfolders: DIVISION
            if (subfolders.length != 3) {
                error("Expected 3 arguments for DIVISION expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "number" || typeof evaluateExpression(path + "/" + subfolders[2]) != "number") {
                error("Expected to find a numeric expression at path " + path + "/" + subfolders[1] + " and " + path + "/" + subfolders[2]);
            }

            return evaluateExpression(path + "/" + subfolders[1]) / evaluateExpression(path + "/" + subfolders[2]);

        case 7:
            //Seven subfolders: LESS THAN
            if (subfolders.length != 3) {
                error("Expected 3 arguments for LESS THAN expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "number" || typeof evaluateExpression(path + "/" + subfolders[2]) != "number") {
                error("Expected to find a numeric expression at path " + path + "/" + subfolders[1] + " and " + path + "/" + subfolders[2]);
            }

            return evaluateExpression(path + "/" + subfolders[1]) < evaluateExpression(path + "/" + subfolders[2]);

        case 8:
            //Eight subfolders: GREATER THAN
            if (subfolders.length != 3) {
                error("Expected 3 arguments for GREATER THAN expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "number" || typeof evaluateExpression(path + "/" + subfolders[2]) != "number") {
                error("Expected to find a numeric expression at path " + path + "/" + subfolders[1] + " and " + path + "/" + subfolders[2]);
            }

            return evaluateExpression(path + "/" + subfolders[1]) > evaluateExpression(path + "/" + subfolders[2]);

        case 9:
            //Nine subfolders: NOT
            if (subfolders.length != 2) {
                error("Expected 2 arguments for NOT expression at path " + path + ", got " + subfolders.length);
            }

            if (typeof evaluateExpression(path + "/" + subfolders[1]) != "boolean") {
                error("Expected to find a boolean expression at path " + path + "/" + subfolders[1]);
            }

            return !evaluateExpression(path + "/" + subfolders[1]);

        default:
            error("Folder at path " + path + " with " + expressionType + " subfolders does not appear to be a valid expression");
            break;
    }
}

//Get the base folder as passed in the arguments to the program
function getBase() {
    let base = process.argv[2];
    if (!base) {
        error("No base folder specified");
    }
    if (!existsSync(base)) {
        error("Base folder '" + base + "' does not exist");
    }
    return base;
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

function error(message) {
    console.error("ERROR: " + message);
    process.exit(1);
}

execute(getBase());
