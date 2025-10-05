var configSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Config');

// Create the UI button interface
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('Splitwise')
      .addItem('Update','updateExpenses')
      .addItem('Test Conn', 'testConn')
      .addToUi();
}

// Checks if Sheets can connect to Splitwise account
function testConn() {
  var ui = SpreadsheetApp.getUi();
  try {
    var splitwise = new Splitwise();
    splitwise.initialize();
    ui.alert("✅ Connection successful!\nUser 1 ID: " + splitwise.user1Id + "\nUser 2 ID: " + splitwise.user2Id);
  } catch (error) {
    ui.alert("❌ Connection failed: " + error.toString());
  }
}

// Main procedure - simplified using Splitwise class
function updateExpenses() {
  try {
    var ui = SpreadsheetApp.getUi();

    // Get date range from sheet
    var fromDate = getFromDateValue();
    var toDate = getToDateValue();
    
    // Create Splitwise instance and fetch expenses
    var splitwise = new Splitwise();
    var expenses = splitwise.getAllExpenses(fromDate, toDate);
    
    // Export to sheet
    exportExpenses(expenses);
    
    ui.alert("✅ Successfully updated " + expenses.length + " expenses!");
    
  } catch (error) {
    var ui = SpreadsheetApp.getUi();
    ui.alert("❌ Error updating expenses: " + error.toString());
    console.error("Error in updateExpenses:", error);
  }
}

// Export expenses to the sheet
function exportExpenses(expenses) {
  var sheet = SpreadsheetApp.getActiveSheet();
  
  // Clear existing data
  var allCells = getExportClearRange();
  allCells.clearContent();
  allCells.setBackground("white");
  
  // Export each expense
  for (var i = 0; i < expenses.length; i++) {
    var expense = expenses[i];
    
    getExportCell(i, 'date').setValue(expense.date);
    getExportCell(i, 'category').setValue(expense.category);
    getExportCell(i, 'subcategory').setValue(expense.subcategory);
    getExportCell(i, 'description').setValue(expense.description);
    getExportCell(i, 'cost').setValue(expense.cost.replace(".", ","));
    
    // Handle null costs
    var cost1 = expense.cost1 == null ? "0" : expense.cost1;
    var cost2 = expense.cost2 == null ? "0" : expense.cost2;
    
    getExportCell(i, 'cost1').setValue(cost1.toString().replace(".", ","));
    getExportCell(i, 'cost2').setValue(cost2.toString().replace(".", ","));
  }
}

// Legacy function compatibility - kept for backward compatibility
function getCurrentUserId() {
  var splitwise = new Splitwise();
  return splitwise.getUserIdFromApiKey(getApiKeyValue());
}

function getUserIdFromApiKey(apiKey) {
  var splitwise = new Splitwise();
  return splitwise.getUserIdFromApiKey(apiKey);
}

function getTripGroupsIds() {
  var splitwise = new Splitwise();
  return splitwise.getTripGroupIds();
}

function getCategories() {
  var splitwise = new Splitwise();
  return splitwise.getCategories();
}
