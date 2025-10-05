/**
 * Splitwise API Class
 * Handles all Splitwise API interactions with support for dual-user expense fetching
 * and duplicate detection based on expense IDs.
 */

class Splitwise {
  constructor() {
    this.baseUrl = "https://secure.splitwise.com/api/v3.0";
    this.user1ApiKey = getUser1ApiKeyValue();
    this.user2ApiKey = getUser2ApiKeyValue();
    this.user1Id = null;
    this.user2Id = null;
    this.categories = null;
    this.tripGroupIds = null;
  }

  /**
   * Initialize user IDs for both users
   */
  async initialize() {
    this.user1Id = this.getUserIdFromApiKey(this.user1ApiKey);
    this.user2Id = this.getUserIdFromApiKey(this.user2ApiKey);
    return this;
  }

  /**
   * Get user ID from API key
   * @param {string} apiKey - The API key to get user ID for
   * @return {number} User ID
   */
  getUserIdFromApiKey(apiKey) {
    const headers = {
      "Authorization": "Bearer " + apiKey
    };

    const options = {
      "headers": headers,
      "method": "GET",
      "muteHttpExceptions": true
    };

    try {
      const response = UrlFetchApp.fetch(this.baseUrl + "/get_current_user", options);
      const data = JSON.parse(response.getContentText());
      
      if (response.getResponseCode() !== 200) {
        throw new Error("Failed to get user ID: " + data.errors.join(", "));
      }
      
      return data.user.id;
    } catch (error) {
      throw new Error("Error fetching user ID: " + error.toString());
    }
  }

  /**
   * Fetch expenses for a specific user within date range
   * @param {string} apiKey - API key for the user
   * @param {Date} fromDate - Start date
   * @param {Date} toDate - End date
   * @return {Array} Array of expenses
   */
  fetchExpensesForUser(apiKey, fromDate, toDate) {

    const payload = {
      "limit": "500",
      "dated_after": fromDate.toJSON(),
      "dated_before": toDate.toJSON()
    };

    const headers = {
      "Authorization": "Bearer " + apiKey
    };

    const options = {
      "headers": headers,
      "payload": payload,
      "method": "GET",
      "muteHttpExceptions": true
    };

    try {
      const response = UrlFetchApp.fetch(this.baseUrl + "/get_expenses", options);
      const data = JSON.parse(response.getContentText());
      
      if (response.getResponseCode() !== 200) {
        throw new Error("Failed to fetch expenses: " + (data.errors || []).join(", "));
      }
      
      return data.expenses || [];
    } catch (error) {
      throw new Error("Error fetching expenses: " + error.toString());
    }
  }

  /**
   * Fetch expenses from both users and merge them with duplicate detection
   * @param {Date} fromDate - Start date
   * @param {Date} toDate - End date
   * @return {Array} Merged array of expenses without duplicates
   */
  fetchAllExpenses(fromDate, toDate) {
    // Ensure user IDs are initialized
    if (!this.user1Id || !this.user2Id) {
      this.initialize();
    }

    console.log("Fetching expenses for User 1...");
    const user1Expenses = this.fetchExpensesForUser(this.user1ApiKey, fromDate, toDate);
    
    console.log("Fetching expenses for User 2...");
    const user2Expenses = this.fetchExpensesForUser(this.user2ApiKey, fromDate, toDate);
    
    console.log(`User 1: ${user1Expenses.length} expenses, User 2: ${user2Expenses.length} expenses`);
    
    // Merge and deduplicate
    const mergedExpenses = this.mergeAndDeduplicateExpenses(user1Expenses, user2Expenses);
    
    console.log(`Merged: ${mergedExpenses.length} unique expenses`);
    return mergedExpenses;
  }

  /**
   * Merge expenses from both users and remove duplicates based on expense ID
   * @param {Array} user1Expenses - Expenses from user 1
   * @param {Array} user2Expenses - Expenses from user 2
   * @return {Array} Merged expenses without duplicates
   */
  mergeAndDeduplicateExpenses(user1Expenses, user2Expenses) {
    const expenseMap = new Map();
    
    // Add all expenses from user 1
    user1Expenses.forEach(expense => {
      expenseMap.set(expense.id, expense);
    });
    
    // Add expenses from user 2, but only if they don't already exist
    user2Expenses.forEach(expense => {
      if (!expenseMap.has(expense.id)) {
        expenseMap.set(expense.id, expense);
      }
    });
    
    // Convert map back to array
    return Array.from(expenseMap.values());
  }

  /**
   * Filter and process expenses
   * @param {Array} expenses - Raw expenses from API
   * @return {Array} Filtered and processed expenses
   */
  filterAndProcessExpenses(expenses) {
    const categories = this.getCategories();
    const tripGroupIds = this.getTripGroupIds();
    const filteredExpenses = [];

    for (let i = 0; i < expenses.length; i++) {
      const fullExpense = expenses[i];

      // Skip deleted expenses and payments between users
      if (fullExpense.deleted_at != null || fullExpense.payment == true) {
        continue;
      }

      // Calculate costs for both users
      const costs = this.calculateUserCosts(fullExpense);
      
      // Create processed expense object
      const expense = {
        id: fullExpense.id,
        date: new Date(fullExpense.date),
        description: fullExpense.description,
        category: categories[fullExpense.category.id]?.category || "Unknown",
        subcategory: categories[fullExpense.category.id]?.subcategory || "Unknown",
        cost: fullExpense.cost,
        cost1: costs.cost1,
        cost2: costs.cost2,
        currency: fullExpense.currency_code
      };

      // Mark as trip if needed
      if (tripGroupIds.indexOf(fullExpense.group_id) > -1) {
        expense.category = "Entertainment";
        expense.subcategory = "Trips";
      }

      filteredExpenses.push(expense);
    }

    return filteredExpenses;
  }

  /**
   * Calculate costs for both users from expense data
   * @param {Object} fullExpense - Full expense object from API
   * @return {Object} Object with cost1 and cost2 properties
   */
  calculateUserCosts(fullExpense) {
    const users = fullExpense.users;
    let cost1 = null;
    let cost2 = null;

    for (let j = 0; j < users.length; j++) {
      if (users[j].user.id == this.user1Id) {
        cost1 = users[j].owed_share;
      }
      if (users[j].user.id == this.user2Id) {
        cost2 = users[j].owed_share;
      }
    }

    return { cost1, cost2 };
  }

  /**
   * Get categories from Splitwise API
   * @return {Object} Categories mapped by ID
   */
  getCategories() {
    if (this.categories) {
      return this.categories;
    }

    const headers = {
      "Authorization": "Bearer " + this.user1ApiKey
    };

    const options = {
      "headers": headers,
      "method": "GET",
      "muteHttpExceptions": true
    };

    try {
      const response = UrlFetchApp.fetch(this.baseUrl + "/get_categories", options);
      const data = JSON.parse(response.getContentText());
      
      if (response.getResponseCode() !== 200) {
        throw new Error("Failed to fetch categories: " + (data.errors || []).join(", "));
      }

      const categories = data.categories;
      const categoriesToReturn = [];

      for (let i = 0; i < categories.length; i++) {
        const subcategories = categories[i].subcategories;
        for (let j = 0; j < subcategories.length; j++) {
          const subcategory = {
            category: categories[i].name,
            subcategory: subcategories[j].name
          };
          categoriesToReturn[subcategories[j].id] = subcategory;
        }
      }

      this.categories = categoriesToReturn;
      return categoriesToReturn;
    } catch (error) {
      throw new Error("Error fetching categories: " + error.toString());
    }
  }

  /**
   * Get trip group IDs from Splitwise API for both users
   * @return {Array} Array of unique trip group IDs from both users
   */
  getTripGroupIds() {
    if (this.tripGroupIds) {
      return this.tripGroupIds;
    }

    console.log("Fetching trip groups for both users...");
    
    // Fetch groups from User 1
    const user1Groups = this.fetchGroupsForUser(this.user1ApiKey, "User 1");
    
    // Fetch groups from User 2
    const user2Groups = this.fetchGroupsForUser(this.user2ApiKey, "User 2");
    
    // Merge and deduplicate trip group IDs
    const allTripGroupIds = this.mergeTripGroupIds(user1Groups, user2Groups);
    
    console.log(`Found ${allTripGroupIds.length} unique trip groups across both users`);
    
    this.tripGroupIds = allTripGroupIds;
    return allTripGroupIds;
  }

  /**
   * Fetch groups for a specific user
   * @param {string} apiKey - API key for the user
   * @param {string} userLabel - Label for logging (e.g., "User 1")
   * @return {Array} Array of trip group IDs for this user
   */
  fetchGroupsForUser(apiKey, userLabel) {
    const headers = {
      "Authorization": "Bearer " + apiKey
    };

    const options = {
      "headers": headers,
      "method": "GET",
      "muteHttpExceptions": true
    };

    try {
      const response = UrlFetchApp.fetch(this.baseUrl + "/get_groups", options);
      const data = JSON.parse(response.getContentText());
      
      if (response.getResponseCode() !== 200) {
        throw new Error(`Failed to fetch groups for ${userLabel}: ` + (data.errors || []).join(", "));
      }

      const groups = data.groups;
      const tripGroupIds = [];

      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        if (group.group_type == "trip" || group.group_type == "travel") {
          tripGroupIds.push(group.id);
        }
      }

      console.log(`${userLabel}: Found ${tripGroupIds.length} trip groups`);
      return tripGroupIds;
      
    } catch (error) {
      throw new Error(`Error fetching groups for ${userLabel}: ` + error.toString());
    }
  }

  /**
   * Merge trip group IDs from both users and remove duplicates
   * @param {Array} user1GroupIds - Trip group IDs from user 1
   * @param {Array} user2GroupIds - Trip group IDs from user 2
   * @return {Array} Merged array of unique trip group IDs
   */
  mergeTripGroupIds(user1GroupIds, user2GroupIds) {
    const groupIdSet = new Set();
    
    // Add all group IDs from user 1
    user1GroupIds.forEach(groupId => {
      groupIdSet.add(groupId);
    });
    
    // Add group IDs from user 2 (Set automatically handles duplicates)
    user2GroupIds.forEach(groupId => {
      groupIdSet.add(groupId);
    });
    
    // Convert Set back to Array
    return Array.from(groupIdSet);
  }

  /**
   * Sort expenses by date
   * @param {Array} expenses - Array of expenses to sort
   * @return {Array} Sorted expenses
   */
  sortExpenses(expenses) {
    return expenses.sort(function(a, b) {
      return new Date(a.date) - new Date(b.date);
    });
  }

  /**
   * Main method to get all processed expenses
   * @param {Date} fromDate - Start date
   * @param {Date} toDate - End date
   * @return {Array} Processed and sorted expenses
   */
  getAllExpenses(fromDate, toDate) {
    try {
      // Validate dates
      if (!fromDate || !toDate) {
        throw new Error('Please specify correct date range! From: ' + fromDate + ', To: ' + toDate);
      }

      // try {
      //   from.setSeconds(from.getSeconds() - 1);
      //   to.setDate(to.getDate() + 1);
      // } catch(e) {
      //   throw new Error('Please specify correct date range! From: ' + fromDate + ', To: ' + toDate);
      // }

      //Adjust dates for API query
      const adjustedFromDate = new Date(fromDate);
      const adjustedToDate = new Date(toDate);
      adjustedFromDate.setSeconds(adjustedFromDate.getSeconds() - 1);
      adjustedToDate.setDate(adjustedToDate.getDate() + 1);

      // Check if date range exceeds 32 days
      const deltaInMilliseconds = adjustedToDate.getTime() - adjustedFromDate.getTime();
      const deltaInDays = deltaInMilliseconds / (1000 * 60 * 60 * 24);
      
      if (deltaInDays > 32) {
        throw new Error('Data interval exceeds one full month');
      }

      // Fetch all expenses from both users
      const rawExpenses = this.fetchAllExpenses(adjustedFromDate, adjustedToDate);
      //const rawExpenses = this.fetchAllExpenses(from, to);
      
      // Filter and process expenses
      const processedExpenses = this.filterAndProcessExpenses(rawExpenses);
      
      // Sort by date
      return this.sortExpenses(processedExpenses);
      
    } catch (error) {
      throw new Error("Error in getAllExpenses: " + error.toString());
    }
  }
}
