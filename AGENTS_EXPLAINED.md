# Agents Explained - Understanding Each Specialized Analyzer

**A detailed look at what each of the three agents does, how they work, and what they analyze.**

---

## Quick Overview

| Agent | Focus | Expertise | Finds | Scores |
|-------|-------|-----------|-------|--------|
| **Code Quality** | Code correctness & safety | Security, bugs, standards | 🔴 Critical issues | 0-100 |
| **Test Coverage** | Validation & reliability | Testing completeness | 🟡 Coverage gaps | 0-100% |
| **Refactoring** | Improvement & modernization | Architecture, patterns | 🟢 Opportunities | Priority levels |

---

## Agent 1: Code Quality Analyzer

### What It Is

A specialized AI agent trained to analyze code and find:
- **Security vulnerabilities** - Exploitable weaknesses
- **Bug risks** - Logic errors, edge cases
- **Code smells** - Patterns indicating problems
- **Style violations** - Inconsistent formatting
- **Performance issues** - Inefficient operations

### How It Works

```
Input: Code file content
  │
  ├─ Parse syntax
  ├─ Analyze patterns
  ├─ Check against rules
  ├─ Look for red flags
  └─ Generate report

Output: Quality report with score
```

### What It Checks

#### 1. Security Issues

```
❌ SQL Injection Risk
   const query = "SELECT * FROM users WHERE id=" + userId
   Problem: User input directly in query!
   Fix: Use parameterized queries

❌ Hardcoded Credentials
   const apiKey = "sk-ant-12345"
   Problem: Secret exposed in code!
   Fix: Use environment variables

❌ Unsafe Deserialization
   const data = eval(jsonString)
   Problem: Can execute arbitrary code!
   Fix: Use JSON.parse()
```

#### 2. Code Smells

```
❌ Function Too Long
   function processOrder() {
     // 500 lines of code...
   }
   Problem: Hard to understand, test, maintain
   Suggestion: Break into smaller functions

❌ Duplicate Code
   if (user.email) { sendEmail(); }
   ...later...
   if (user.email) { sendEmail(); }
   Problem: Changes need to be made twice
   Suggestion: Extract to function

❌ Magic Numbers
   if (array.length > 100) { ... }
   Problem: Why 100? Not clear!
   Suggestion: const MAX_ITEMS = 100;
```

#### 3. Style Violations

```
❌ Inconsistent Naming
   var userName;      // camelCase
   var user_age;      // snake_case
   var USERID;        // CONSTANT_CASE
   Problem: Looks unprofessional, hard to read
   Fix: Choose one convention and stick with it

❌ Missing Braces
   if (true) doSomething();
   Problem: Error-prone, can silently break
   Fix: Always use { }

❌ Unused Variables
   const temp = calculateValue();
   // temp never used
   Problem: Code clutter, confusing
   Fix: Remove unused variable
```

#### 4. Performance Issues

```
❌ Query in Loop
   for (let i = 0; i < ids.length; i++) {
     const user = await fetchUser(ids[i]);
   }
   Problem: If 1000 items, makes 1000 API calls sequentially!
   Time: 1000s (way too slow)
   Fix: Use Promise.all() for parallel, or batch fetch

❌ Inefficient Algorithm
   // Finding if item exists
   array.includes(item)  // O(n) - checks every item
   vs
   Set.has(item)         // O(1) - instant lookup
   Problem: Slower as array grows
   Fix: Use appropriate data structure

❌ Unnecessary DOM Manipulation
   element.innerHTML = element.innerHTML + newContent;
   Problem: Rewrites entire DOM, causes reflow
   Fix: Use appendChild() for single update
```

### Scoring Criteria

```
Quality Score: 0-100

100-90: ✅ Excellent
├─ No security issues
├─ Clean code
├─ Good performance
└─ Professional quality

80-89: ✅ Good
├─ Minor issues
├─ Mostly clean
├─ Works well
└─ Needs small improvements

70-79: ⚠️ Acceptable
├─ Some issues
├─ Could be cleaner
├─ Performance OK
└─ Needs refactoring

60-69: ❌ Needs Work
├─ Multiple issues
├─ Poor practices
├─ Performance problems
└─ Requires fixes

Below 60: 🔴 Critical
├─ Serious issues
├─ Security problems
├─ Bugs likely
└─ Must refactor
```

### Example Analysis

**Input Code:**
```javascript
function processPayment(amount, cardNumber) {
  // Store secret!
  const SECRET = "sk-live-12345";

  // SQL query
  const query = "SELECT * FROM users WHERE card='" + cardNumber + "'";

  for (let i = 0; i < 1000; i++) {
    db.query(query);  // 1000 queries!
  }

  return amount;
}
```

**Analysis Output:**
```
Code Quality: 35/100 🔴 Critical

SECURITY ISSUES (3):
❌ Hardcoded secret exposed
   Location: Line 2
   Severity: CRITICAL
   Fix: Move to environment variables

❌ SQL injection vulnerability
   Location: Line 5
   Severity: CRITICAL
   Fix: Use parameterized queries

PERFORMANCE (2):
❌ Query in loop
   Location: Line 8
   Severity: HIGH
   Impact: 1000 sequential database calls!
   Fix: Move query outside loop or batch

BEST PRACTICES (1):
❌ Missing error handling
   Location: db.query call
   Severity: MEDIUM
   Fix: Add try-catch block

RECOMMENDATION:
This code has critical security issues and
performance problems. Must be refactored
before production use.
```

---

## Agent 2: Test Coverage Analyzer

### What It Is

A specialized AI agent that:
- **Maps tested code** - What has tests
- **Identifies gaps** - What's missing tests
- **Checks coverage** - Percentage of code tested
- **Finds edge cases** - Uncommon scenarios untested
- **Evaluates quality** - Are tests good quality

### How It Works

```
Input: Code + Test files
  │
  ├─ Parse test assertions
  ├─ Map to code lines
  ├─ Identify untested paths
  ├─ Find edge cases
  └─ Analyze test quality

Output: Coverage report with gaps
```

### What It Checks

#### 1. Coverage Percentage

```
✅ 95% Coverage
   99 of 100 lines tested
   Only 1 edge case missing

⚠️ 75% Coverage
   75 of 100 lines tested
   25% of code paths untested

🔴 30% Coverage
   Only 30 of 100 lines tested
   70% of code is untested!
```

#### 2. Untested Paths

```
Code:
function handlePayment(amount) {
  if (amount < 0) {                    // ← UNTESTED PATH
    throw new Error("Invalid amount");
  }

  if (isPremiumUser) {                 // ← UNTESTED PATH
    applyDiscount(amount);
  }

  return processTransaction(amount);   // ← TESTED
}

Analysis:
❌ Error case not tested
   "What if amount < 0?"
   Currently: Code never tested for this case

❌ Premium user path not tested
   "What if isPremiumUser is true?"
   Currently: Only tested for regular users
```

#### 3. Edge Cases

```
Edge cases often missed:

Function: parseDate("2024-12-25")

Tests usually cover:
✅ Normal case: "2024-12-25"

Tests often miss:
❌ Empty string: ""
❌ Invalid format: "invalid"
❌ Leap day: "2024-02-29"
❌ Future dates: "2099-12-31"
❌ Past dates: "1900-01-01"
❌ Null/undefined
❌ Very large numbers
❌ Special characters
```

#### 4. Error Path Testing

```
Code:
async function fetchUser(id) {
  const user = await api.get(`/users/${id}`);  // ← What if error?
  return user;
}

✅ Happy path tested:
   await fetchUser(1) → user data

❌ Error path untested:
   await fetchUser(null) → throws?
   await fetchUser(invalid) → error handling?
   Network timeout → what happens?
   API returns 404 → handled?
```

### Coverage Metrics

```
Line Coverage: 75%
├─ 75 of 100 lines executed
└─ Doesn't mean tests are good!

Branch Coverage: 60%
├─ if/else branches tested
├─ Both true and false paths
└─ More meaningful than line coverage

Function Coverage: 85%
├─ All functions called
├─ But might miss edge cases
└─ Useful high-level metric

Actual Usage: Hardest to measure
├─ Are the realistic scenarios tested?
├─ Are integration paths tested?
└─ This is what really matters
```

### Scoring Criteria

```
Test Coverage Score: 0-100%

95-100%: ✅ Excellent
├─ Comprehensive testing
├─ Edge cases covered
├─ Error paths tested
└─ High confidence in code

85-94%: ✅ Good
├─ Most code tested
├─ Few gaps
├─ Reasonable confidence
└─ Minor improvements needed

75-84%: ⚠️ Acceptable
├─ Core paths tested
├─ Some gaps exist
├─ Medium confidence
└─ Needs more testing

50-74%: ❌ Needs Work
├─ Large untested areas
├─ Many gaps
├─ Low confidence
└─ Significant testing needed

Below 50%: 🔴 Insufficient
├─ Mostly untested
├─ Can't rely on code
├─ Major testing required
└─ High bug risk
```

### Example Analysis

**Input Code + Tests:**
```javascript
function calculateDiscount(amount, isVIP) {
  if (amount < 0) return 0;

  if (isVIP && amount > 100) {
    return amount * 0.2;
  }

  return amount * 0.1;
}

// Tests:
test("normal discount", () => {
  expect(calculateDiscount(50, false)).toBe(5);
});

test("VIP discount", () => {
  expect(calculateDiscount(150, true)).toBe(30);
});
```

**Analysis Output:**
```
Test Coverage: 60% ⚠️ Needs Work

COVERAGE BREAKDOWN:
├─ Line coverage: 60%
│  Lines tested: 1 of 5
│
├─ Branch coverage: 50%
│  ✅ Testing: amount < 0 → NO, isVIP = true
│  ✅ Testing: amount < 0 → NO, isVIP = false
│  ❌ Missing: amount < 0 → YES
│  ❌ Missing: isVIP = true, amount ≤ 100
│
└─ Function coverage: 100%
   Function is called (but not thoroughly)

MISSING TEST CASES:
1. ❌ Negative amount
   Test: calculateDiscount(-50, false)
   Expected: 0
   Impact: HIGH - Input validation

2. ❌ VIP with low amount
   Test: calculateDiscount(50, true)
   Expected: 5 (10% not 20%)
   Impact: HIGH - Incorrect discount

3. ❌ Zero amount
   Test: calculateDiscount(0, false)
   Expected: 0
   Impact: MEDIUM - Edge case

RECOMMENDATION:
Add 3 more test cases to reach 100% coverage.
Currently missing validation and boundary cases.

Risk: 40% of code paths untested = higher bug risk
```

---

## Agent 3: Refactoring Suggester

### What It Is

A specialized AI agent that:
- **Identifies improvements** - Opportunities to enhance
- **Suggests modernization** - Update to newer patterns
- **Recommends restructuring** - Better organization
- **Finds duplicate code** - Code reuse opportunities
- **Prioritizes changes** - By impact and effort

### How It Works

```
Input: Code file
  │
  ├─ Analyze structure
  ├─ Compare to best practices
  ├─ Spot duplicates
  ├─ Identify opportunities
  └─ Prioritize by impact

Output: Refactoring suggestions with reasoning
```

### What It Checks

#### 1. Modernization

```
OLD WAY (Don't use):
var x = 1;
const array = [1, 2, 3];
for (let i = 0; i < array.length; i++) {
  console.log(array[i]);
}

NEW WAY (Better):
const array = [1, 2, 3];
array.forEach(item => console.log(item));

Benefit: Shorter, clearer, less error-prone
```

#### 2. Code Extraction

```
Duplication:
function processOrder() {
  validateEmail(email);
  formatEmail(email);
  checkEmailExists(email);
  // ...validation logic
}

function saveUser() {
  validateEmail(email);
  formatEmail(email);
  checkEmailExists(email);
  // ...save logic
}

Suggestion: Extract to helper
function validateUserEmail(email) {
  validateEmail(email);
  formatEmail(email);
  checkEmailExists(email);
}

Benefit: DRY (Don't Repeat Yourself), maintainability
```

#### 3. Architectural Improvements

```
Problem: God Object (class doing too much)
class User {
  validateEmail() { ... }
  validatePassword() { ... }
  validatePhoneNumber() { ... }
  sendWelcomeEmail() { ... }
  generateReport() { ... }
  cacheInRedis() { ... }
  logToAnalytics() { ... }
}

Suggestion: Split into focused classes
class User { }
class UserValidator { }
class UserNotifier { }
class UserLogger { }

Benefit: Single Responsibility, easier testing
```

#### 4. Performance Optimization

```
Problem: N+1 Query
for (const userId of userIds) {
  const user = await db.getUser(userId);  // Query per ID!
}

Suggestion: Batch query
const users = await db.getUsers(userIds);  // Single query

Benefit: Faster (1 query vs 100), less resource usage
```

#### 5. Readability

```
Before: Unclear
const x = arr.filter(i => i.price > 100 && i.inStock);

After: Clear
const affordableItems = items
  .filter(item => item.price > 100)
  .filter(item => item.inStock);

Benefit: Easier to understand, maintain, debug
```

### Priority Levels

```
🔴 High Priority
├─ Addresses bugs or risks
├─ Significant performance impact
├─ Improves security
└─ Effort: Small to Medium

🟡 Medium Priority
├─ Improves maintainability
├─ Moderate code cleanup
├─ Nice-to-have improvements
└─ Effort: Medium

🟢 Low Priority
├─ Code style/consistency
├─ Documentation
├─ Minor optimizations
└─ Effort: Small
```

### Scoring Approach

```
Quality: Before vs After

Before:
function calculateTax(income) {
  if (income > 50000) {
    if (married) {
      return income * 0.22;
    } else {
      return income * 0.25;
    }
  } else if (income > 20000) {
    return income * 0.12;
  } else {
    return income * 0.05;
  }
}

After:
const TAX_BRACKETS = [
  { min: 50000, married: 0.22, single: 0.25 },
  { min: 20000, married: 0.15, single: 0.12 },
  { min: 0, married: 0.05, single: 0.05 }
];

function calculateTax(income, married) {
  const bracket = TAX_BRACKETS.find(b => income >= b.min);
  return income * (married ? bracket.married : bracket.single);
}

Improvement:
❌ Nested ifs (hard to follow)   → ✅ Clear data structure
❌ Repeated logic                → ✅ DRY principle
❌ Hard to modify tax rates      → ✅ Easy configuration
```

### Example Analysis

**Input Code:**
```javascript
class OrderProcessor {
  processOrder(order) {
    // Validation
    if (!order.items || order.items.length === 0) {
      throw new Error("No items");
    }
    if (!order.email) {
      throw new Error("No email");
    }
    if (!order.email.includes("@")) {
      throw new Error("Invalid email");
    }

    // Calculate price
    let total = 0;
    for (let i = 0; i < order.items.length; i++) {
      total = total + order.items[i].price;
    }

    // Apply discount
    if (order.vip) {
      total = total * 0.8;
    }

    // Send email
    this.sendEmail(order.email, `Total: ${total}`);

    // Log
    console.log("Order: " + order.id + " Total: " + total);

    return { id: order.id, total: total };
  }
}
```

**Analysis Output:**
```
Refactoring Opportunities: 6

🔴 HIGH PRIORITY (2):

1. Extract Validation
   Current: Validation mixed with business logic
   Suggestion:
   ```
   class OrderValidator {
     validateOrder(order) {
       this.validateItems(order.items);
       this.validateEmail(order.email);
     }
   }
   ```
   Benefit: Testable, reusable, cleaner code
   Effort: 10 minutes

2. Extract Calculation
   Current: Price calculation inline
   Suggestion:
   ```
   class PriceCalculator {
     calculate(items, isVIP) { ... }
   }
   ```
   Benefit: Reusable, testable, DRY
   Effort: 15 minutes

🟡 MEDIUM PRIORITY (2):

3. Use reduce() instead of loop
   Current:
   let total = 0;
   for (let i = 0; i < order.items.length; i++) {
     total = total + order.items[i].price;
   }

   Better:
   const total = order.items.reduce(
     (sum, item) => sum + item.price, 0
   );

   Benefit: More functional, cleaner
   Effort: 5 minutes

4. Use Modern String Interpolation
   Current: "Order: " + order.id + " Total: " + total
   Better: `Order: ${order.id} Total: ${total}`
   Benefit: Cleaner, more readable
   Effort: 2 minutes

🟢 LOW PRIORITY (2):

5. Consider Dependency Injection
   Current: this.sendEmail() (tightly coupled)
   Suggestion: Constructor injection
   Benefit: Easier testing, decoupling
   Effort: 20 minutes

6. Add JSDoc Comments
   Current: No documentation
   Suggestion: Document parameters and return
   Benefit: Clearer API for users
   Effort: 10 minutes

ESTIMATED TOTAL EFFORT:
├─ High Priority: 25 minutes
├─ Medium Priority: 7 minutes
└─ Low Priority: 30 minutes (optional)

IMPACT AFTER REFACTORING:
├─ Code quality: 65 → 85 (↑ 20 points!)
├─ Maintainability: Significantly improved
├─ Testability: Much easier to unit test
└─ Performance: Small improvement (reduce vs loop)
```

---

## Agent Comparison

### What Each Finds

```
Code:
function getUserData(id) {
  const data = "SELECT * FROM users WHERE id=" + id;
  for (let i = 0; i < 1000; i++) {
    db.query(data);
  }
  return { id: id };
}

Code Quality Agent finds:
❌ SQL injection vulnerability
❌ N+1 query problem
❌ Performance issue
Score: 25/100

Test Coverage Agent finds:
❌ No tests exist
❌ Error cases untested
❌ Edge cases missing
Coverage: 0%

Refactoring Agent finds:
❌ Extract validation
❌ Extract database call
❌ Use parameterized queries
❌ Modernize syntax
Opportunities: 4
```

### Working Together

```
Code Quality: Finds the problems
   │
   ├─ Bug: SQL injection
   ├─ Performance: N+1 query
   └─ Issue: Poor structure

   ↓ Orchestrator combines findings

Test Coverage: Validates fixes
   │
   ├─ Need tests for error cases
   ├─ Need tests for SQL scenarios
   └─ Need tests for performance

   ↓ Orchestrator combines findings

Refactoring: Suggests improvements
   │
   ├─ Extract query logic
   ├─ Modernize API
   └─ Add error handling

   ↓ Orchestrator creates comprehensive report

Final Report:
✅ All issues documented
✅ All gaps identified
✅ All improvements suggested
✅ Prioritized by impact
```

---

## Summary

**Each Agent's Role:**

| Agent | Asks | Finds | Scores |
|-------|------|-------|--------|
| Quality | "Is this code safe and correct?" | Bugs, security, style | 0-100 |
| Testing | "Is this code well tested?" | Gaps, missing cases | 0-100% |
| Refactoring | "Can this code be better?" | Opportunities | Priority |

**Together they provide:** Complete, comprehensive code review

---

**Next Read:** [CONCEPTS_AND_TECHNIQUES.md](./CONCEPTS_AND_TECHNIQUES.md) - Technology explanations
**Or Read:** [QUICK_START.md](./QUICK_START.md) - Get started running
