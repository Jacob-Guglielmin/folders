# Folders Documentation

## Statements/Control Flow

### if (0):

- second folder contains expression to evaluate
- third folder runs on true
- fourth folder runs on false (if it exists)

### print (1):

- second folder contains expression to log to the console

### set (2):

- second folder contains variable id to set (number of folders)
- third folder contains value to set

### while (3):

- second folder contains boolean expression to evaluate each iteration
- third folder contains list of commands to execute

## Expressions

### literal (0):

- second folder contains datatype: 0 folders = boolean, 1 folder = numeric, 2 folders = text
- third folder contains value

### variable (1):

- second folder contains variable id (number of folders)

### equality (2):

- second and third folders contain values to compare
- returns true if both values are identical, false otherwise
- NO TYPE CONVERSION

### addition (3):

- second and third folders contain values to add
- NO TYPE CONVERSION

### subtraction (4):

- third folder contains value to subtract from value in second folder
- NO TYPE CONVERSION

### multiplication (5):

- see addition

### division (6):

- see subtraction

### less than (7):

- returns true if value in second folder is less than value in third folder

### greater than (8):

- see less than

### not (9):

- returns the opposite value to the boolean in the second folder

## Literals

### boolean (0)

- if there is a folder inside the value folder, true
- otherwise false

### numeric (1)

- binary - each folder can either contain a folder or not
- least significant bit first

### text (2)

- each subfolder in the value represents one character
- each character is 5 bits: 00001 is A, 00010 is B, and so on

#### Symbols
- " ": 11010
- ",": 11011
- ".": 11100
- "!": 11101
- "?": 11110
- ":": 11111
