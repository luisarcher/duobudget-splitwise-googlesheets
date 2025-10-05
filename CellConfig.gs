/**
 * Cell Configuration File
 * This file centralizes all cell coordinates and ranges used in the Splitwise application
 * 
 * Usage: Instead of hardcoding cell references, call the appropriate getter function
 * Example: Instead of configSheet.getRange(4, 2), use getCellConfig().apiKey
 */

// Main configuration object containing all cell coordinates
function getCellConfig() {
  return {
    // Config Sheet cells
    config: {
      apiKey: { row: 4, col: 2 },              // Main API key
      userCurrency: { row: 2, col: 4 },        // User currency (commented in original)
      user1ApiKey: { row: 8, col: 2 },         // User 1 API key
      user2ApiKey: { row: 9, col: 2 }          // User 2 API key
    },
    
    // Date range cells (on active sheet)
    dateRange: {
      fromDate: { row: 1, col: 31 },           // W1 - From date
      toDate: { row: 2, col: 31 }              // W2 - To date
    },
    
    // Export data area
    export: {
      dataStartRow: 3,                         // First row for expense data
      clearRange: {                            // Range to clear before export
        startRow: 3,
        startCol: 1,
        numRows: 197,
        numCols: 5
      },
      columns: {
        date: 1,                               // Column A
        category: 2,                           // Column B
        subcategory: 3,                        // Column C
        description: 4,                        // Column D
        cost: 5,                              // Column E
        cost1: 6,                             // Column F (User 1 cost)
        cost2: 7                              // Column G (User 2 cost)
      }
    },
    
    // Sheet names
    sheetNames: {
      config: 'Config'
    }
  };
}

// Helper functions to get specific cell references

/**
 * Get a cell reference from config sheet
 * @param {string} configKey - Key from the config object (e.g., 'apiKey', 'user1ApiKey')
 * @return {Range} Range object for the specified cell
 */
function getConfigCell(configKey) {
  var config = getCellConfig().config[configKey];
  if (!config) {
    throw new Error('Invalid config key: ' + configKey);
  }
  var configSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(getCellConfig().sheetNames.config);
  return configSheet.getRange(config.row, config.col);
}

/**
 * Get a date range cell from active sheet
 * @param {string} dateKey - Either 'fromDate' or 'toDate'
 * @return {Range} Range object for the specified date cell
 */
function getDateRangeCell(dateKey) {
  var config = getCellConfig().dateRange[dateKey];
  if (!config) {
    throw new Error('Invalid date key: ' + dateKey);
  }
  var sheet = SpreadsheetApp.getActiveSheet();
  return sheet.getRange(config.row, config.col);
}

/**
 * Get the range for clearing export data
 * @return {Range} Range object for the data area to clear
 */
function getExportClearRange() {
  var config = getCellConfig().export.clearRange;
  var sheet = SpreadsheetApp.getActiveSheet();
  return sheet.getRange(config.startRow, config.startCol, config.numRows, config.numCols);
}

/**
 * Get a cell in the export data area
 * @param {number} rowIndex - Row index (0-based, will be added to dataStartRow)
 * @param {string} columnKey - Column key from export.columns (e.g., 'date', 'category')
 * @return {Range} Range object for the specified export cell
 */
function getExportCell(rowIndex, columnKey) {
  var config = getCellConfig().export;
  var columnNumber = config.columns[columnKey];
  if (!columnNumber) {
    throw new Error('Invalid column key: ' + columnKey);
  }
  var sheet = SpreadsheetApp.getActiveSheet();
  return sheet.getRange(config.dataStartRow + rowIndex, columnNumber);
}

// Convenience functions for commonly used values

/**
 * Get the API key value from config
 * @return {string} API key value
 */
function getApiKeyValue() {
  return getConfigCell('apiKey').getValue();
}

/**
 * Get User 1 API key value from config
 * @return {string} User 1 API key value
 */
function getUser1ApiKeyValue() {
  return getConfigCell('user1ApiKey').getValue();
}

/**
 * Get User 2 API key value from config
 * @return {string} User 2 API key value
 */
function getUser2ApiKeyValue() {
  return getConfigCell('user2ApiKey').getValue();
}

/**
 * Get the from date value
 * @return {Date} From date value
 */
function getFromDateValue() {
  return getDateRangeCell('fromDate').getValue();
}

/**
 * Get the to date value
 * @return {Date} To date value
 */
function getToDateValue() {
  return getDateRangeCell('toDate').getValue();
}

/**
 * Get the data start row number
 * @return {number} First row number for expense data
 */
function getDataStartRow() {
  return getCellConfig().export.dataStartRow;
}
