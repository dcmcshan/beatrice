# Instructor Notes Example

This is an example of instructor notes that can be placed in the `.instructor/` directory of a GitHub Classroom assignment repository.

## Directory Structure

```
assignment-repo/
├── .instructor/
│   ├── notes.md              # General teaching notes
│   ├── solution.md           # Solution guide
│   ├── common-errors.md      # Common student mistakes
│   └── grading-guide.md      # Detailed grading instructions
```

## notes.md

```markdown
# Teaching Notes - Lab 1: Neural Networks

## Overview

This lab introduces students to basic neural network concepts through implementing a perceptron.

## Key Concepts to Emphasize

1. **Linear Combination**
   - Weighted sum of inputs
   - Bias term importance
   - Vector notation

2. **Activation Functions**
   - Step function for binary classification
   - Sigmoid for smooth gradients
   - When to use each

3. **Gradient Descent**
   - Learning rate selection
   - Convergence criteria
   - Local vs global minima

## Common Student Questions

**Q: Why do we need a bias term?**
A: The bias allows the decision boundary to shift away from the origin. Without it, the perceptron can only learn patterns that pass through the origin.

**Q: How do I choose the learning rate?**
A: Start with 0.01. If training is slow, increase it. If loss oscillates, decrease it. Typical range: 0.001 to 0.1.

**Q: What if my perceptron doesn't converge?**
A: Check if the data is linearly separable. Perceptrons can only learn linearly separable patterns. Also verify your gradient calculation.

## Timing

- Lecture: 50 minutes
- Lab work: 90-120 minutes
- Expected completion: 1 week

## Prerequisites

Students should understand:
- Basic Python programming
- Linear algebra (vectors, matrices)
- Calculus (derivatives, chain rule)
- Basic probability

## Extensions for Advanced Students

1. Implement multi-class perceptron
2. Add momentum to gradient descent
3. Visualize decision boundary
4. Compare different activation functions
5. Implement early stopping
```

## solution.md

```markdown
# Solution Guide - Lab 1: Neural Networks

**⚠️ INSTRUCTOR ONLY - DO NOT SHARE WITH STUDENTS**

## Complete Implementation

### Perceptron Class

```python
import numpy as np

class Perceptron:
    def __init__(self, input_size, learning_rate=0.01):
        """
        Initialize perceptron with random weights.
        
        Args:
            input_size: Number of input features
            learning_rate: Step size for gradient descent
        """
        # Initialize weights with small random values
        self.weights = np.random.randn(input_size) * 0.01
        self.bias = 0.0
        self.learning_rate = learning_rate
        
    def activation(self, z):
        """
        Sigmoid activation function.
        
        Args:
            z: Linear combination of inputs and weights
            
        Returns:
            Activated output between 0 and 1
        """
        return 1 / (1 + np.exp(-z))
    
    def forward(self, X):
        """
        Forward pass: compute predictions.
        
        Args:
            X: Input features (n_samples, n_features)
            
        Returns:
            predictions: Output probabilities (n_samples,)
        """
        # Linear combination: z = X @ w + b
        z = np.dot(X, self.weights) + self.bias
        
        # Apply activation function
        predictions = self.activation(z)
        
        return predictions
    
    def backward(self, X, y, predictions):
        """
        Backward pass: compute gradients and update weights.
        
        Args:
            X: Input features (n_samples, n_features)
            y: True labels (n_samples,)
            predictions: Model predictions (n_samples,)
        """
        n_samples = X.shape[0]
        
        # Compute error: difference between prediction and true label
        error = predictions - y
        
        # Compute gradients
        # dL/dw = (1/n) * X^T @ error
        dw = (1 / n_samples) * np.dot(X.T, error)
        
        # dL/db = (1/n) * sum(error)
        db = (1 / n_samples) * np.sum(error)
        
        # Update weights using gradient descent
        # w = w - learning_rate * dw
        self.weights -= self.learning_rate * dw
        self.bias -= self.learning_rate * db
    
    def train(self, X, y, epochs=100):
        """
        Train the perceptron.
        
        Args:
            X: Training features (n_samples, n_features)
            y: Training labels (n_samples,)
            epochs: Number of training iterations
            
        Returns:
            losses: List of loss values per epoch
        """
        losses = []
        
        for epoch in range(epochs):
            # Forward pass
            predictions = self.forward(X)
            
            # Compute loss (binary cross-entropy)
            loss = -np.mean(y * np.log(predictions + 1e-8) + 
                           (1 - y) * np.log(1 - predictions + 1e-8))
            losses.append(loss)
            
            # Backward pass
            self.backward(X, y, predictions)
            
            # Print progress every 10 epochs
            if (epoch + 1) % 10 == 0:
                print(f"Epoch {epoch + 1}/{epochs}, Loss: {loss:.4f}")
        
        return losses
    
    def predict(self, X, threshold=0.5):
        """
        Make binary predictions.
        
        Args:
            X: Input features (n_samples, n_features)
            threshold: Decision threshold (default: 0.5)
            
        Returns:
            predictions: Binary predictions (n_samples,)
        """
        probabilities = self.forward(X)
        return (probabilities >= threshold).astype(int)
```

## Key Implementation Details

### Weight Initialization
- Use small random values (multiply by 0.01)
- Prevents saturation of activation function
- Helps with convergence

### Gradient Calculation
- Error = predictions - y (not y - predictions)
- Average over batch (divide by n_samples)
- Subtract gradient (gradient descent, not ascent)

### Numerical Stability
- Add small epsilon (1e-8) to log calculations
- Prevents log(0) errors
- Doesn't affect results significantly

## Testing

```python
# Test with simple linearly separable data
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([0, 0, 0, 1])  # AND gate

perceptron = Perceptron(input_size=2, learning_rate=0.1)
losses = perceptron.train(X, y, epochs=100)

predictions = perceptron.predict(X)
print("Predictions:", predictions)
print("Expected:", y)
print("Accuracy:", np.mean(predictions == y))
```

## Expected Output

```
Epoch 10/100, Loss: 0.6234
Epoch 20/100, Loss: 0.5123
Epoch 30/100, Loss: 0.4234
...
Epoch 100/100, Loss: 0.1234

Predictions: [0 0 0 1]
Expected: [0 0 0 1]
Accuracy: 1.0
```
```

## common-errors.md

```markdown
# Common Student Errors - Lab 1

## 1. Incorrect Gradient Direction

**Error:**
```python
self.weights += self.learning_rate * dw  # WRONG!
```

**Correct:**
```python
self.weights -= self.learning_rate * dw  # RIGHT
```

**Explanation:**
Gradient descent minimizes loss by moving in the opposite direction of the gradient. Using += would maximize loss instead.

**How to Detect:**
- Loss increases instead of decreases
- Model performance gets worse over time

## 2. Forgetting Activation Derivative

**Error:**
```python
# In backward pass
error = predictions - y
dw = np.dot(X.T, error)  # Missing activation derivative!
```

**Correct:**
```python
# For sigmoid activation
error = predictions - y  # This already includes derivative for cross-entropy + sigmoid
dw = np.dot(X.T, error)
```

**Explanation:**
When using cross-entropy loss with sigmoid activation, the derivative simplifies to (predictions - y). Students often try to manually compute sigmoid derivative, which is unnecessary.

## 3. Dimension Mismatches

**Error:**
```python
# X is (n_samples, n_features)
# weights is (n_features,)
z = np.dot(weights, X)  # WRONG! Dimensions don't match
```

**Correct:**
```python
z = np.dot(X, weights)  # RIGHT
# Or equivalently: z = X @ weights
```

**How to Detect:**
- ValueError: shapes not aligned
- Results have wrong dimensions

## 4. Not Averaging Gradients

**Error:**
```python
dw = np.dot(X.T, error)  # Missing division by n_samples
```

**Correct:**
```python
n_samples = X.shape[0]
dw = (1 / n_samples) * np.dot(X.T, error)
```

**Explanation:**
Gradients should be averaged over the batch. Without this, learning rate becomes dependent on batch size.

## 5. Wrong Loss Function

**Error:**
```python
# Using MSE for binary classification
loss = np.mean((predictions - y) ** 2)
```

**Correct:**
```python
# Use binary cross-entropy
loss = -np.mean(y * np.log(predictions + 1e-8) + 
               (1 - y) * np.log(1 - predictions + 1e-8))
```

**Explanation:**
MSE can work but cross-entropy is more appropriate for classification and has better gradient properties.

## 6. Forgetting Bias Term

**Error:**
```python
z = np.dot(X, self.weights)  # Missing bias!
```

**Correct:**
```python
z = np.dot(X, self.weights) + self.bias
```

**How to Detect:**
- Model can't learn patterns that don't pass through origin
- Poor performance on simple datasets

## 7. Learning Rate Too High

**Symptoms:**
- Loss oscillates wildly
- Loss becomes NaN or infinity
- Model never converges

**Solution:**
```python
# Try smaller learning rate
perceptron = Perceptron(learning_rate=0.001)  # Instead of 0.1
```

## 8. Not Handling Edge Cases

**Error:**
```python
return 1 / (1 + np.exp(-z))  # Can overflow for large |z|
```

**Better:**
```python
# Use numpy's built-in which handles overflow
return 1 / (1 + np.exp(-np.clip(z, -500, 500)))
```

## Quick Debugging Checklist

- [ ] Weights initialized to small random values?
- [ ] Gradient direction is subtraction (not addition)?
- [ ] Dimensions match in all operations?
- [ ] Gradients averaged over batch size?
- [ ] Bias term included in forward pass?
- [ ] Bias updated in backward pass?
- [ ] Learning rate reasonable (0.001 - 0.1)?
- [ ] Activation function applied correctly?
- [ ] Loss decreasing over epochs?
- [ ] No NaN or infinity values?
```

## grading-guide.md

```markdown
# Grading Guide - Lab 1: Neural Networks

## Rubric Breakdown

### Implementation (40 points)

#### Perceptron Class Structure (10 points)
- [ ] 10: Complete class with all required methods
- [ ] 7: Missing one method or incomplete implementation
- [ ] 4: Multiple missing methods
- [ ] 0: No class structure

#### Forward Pass (10 points)
- [ ] 10: Correct linear combination and activation
- [ ] 7: Minor error (e.g., missing bias)
- [ ] 4: Major error (e.g., wrong dimensions)
- [ ] 0: Not implemented

#### Backward Pass (15 points)
- [ ] 15: Correct gradient calculation and weight update
- [ ] 12: Minor error (e.g., not averaging gradients)
- [ ] 8: Major error (e.g., wrong gradient direction)
- [ ] 4: Attempted but mostly incorrect
- [ ] 0: Not implemented

#### Training Loop (5 points)
- [ ] 5: Complete loop with loss tracking
- [ ] 3: Loop works but missing features
- [ ] 0: Not implemented

### Testing (30 points)

#### Unit Tests Pass (20 points)
- [ ] 20: All tests pass
- [ ] 15: 75% of tests pass
- [ ] 10: 50% of tests pass
- [ ] 5: 25% of tests pass
- [ ] 0: No tests pass

#### Edge Cases (10 points)
- [ ] 10: Handles all edge cases correctly
- [ ] 7: Handles most edge cases
- [ ] 4: Handles some edge cases
- [ ] 0: No edge case handling

### Code Quality (20 points)

#### Documentation (8 points)
- [ ] 8: All functions documented with docstrings
- [ ] 6: Most functions documented
- [ ] 3: Some documentation
- [ ] 0: No documentation

#### Code Style (7 points)
- [ ] 7: Follows PEP 8, clean and readable
- [ ] 5: Minor style issues
- [ ] 2: Major style issues
- [ ] 0: Unreadable code

#### Variable Names (5 points)
- [ ] 5: Clear, descriptive names
- [ ] 3: Mostly clear names
- [ ] 1: Poor naming
- [ ] 0: Incomprehensible names

### Analysis (10 points)

#### Written Analysis (10 points)
- [ ] 10: Thorough analysis with insights
- [ ] 7: Good analysis, missing some depth
- [ ] 4: Basic analysis
- [ ] 0: No analysis

## Grading Process

### Step 1: Automated Testing (5 minutes)
1. Run unit tests
2. Check code style with flake8
3. Record test results

### Step 2: Code Review (10 minutes)
1. Review implementation correctness
2. Check for common errors
3. Evaluate code quality
4. Note any issues

### Step 3: Analysis Review (5 minutes)
1. Read written analysis
2. Check for understanding
3. Evaluate depth of insights

### Step 4: Feedback Generation (5 minutes)
1. Summarize strengths
2. List areas for improvement
3. Provide specific suggestions
4. Calculate final score

## Common Grading Scenarios

### Scenario 1: Perfect Implementation
- All tests pass
- Clean, well-documented code
- Thoughtful analysis
- **Grade: 95-100**

### Scenario 2: Working but Messy
- Tests pass but code is hard to read
- Missing documentation
- Basic analysis
- **Grade: 75-85**

### Scenario 3: Partially Working
- Some tests pass
- Implementation has errors
- Attempted analysis
- **Grade: 60-75**

### Scenario 4: Incomplete
- Few tests pass
- Major implementation issues
- Minimal effort
- **Grade: 40-60**

## Feedback Templates

### Excellent Work
```
Excellent work! Your implementation is correct and well-structured. 
Your code is clean and well-documented. Your analysis shows deep 
understanding of the concepts. Keep up the great work!

Strengths:
- Correct implementation of all methods
- Clean, readable code with good documentation
- Thoughtful analysis with insights

Minor suggestions:
- [Specific suggestion if any]

Grade: [95-100]/100
```

### Good Work with Room for Improvement
```
Good work! Your implementation is mostly correct and functional.
There are a few areas where you can improve.

Strengths:
- [List strengths]

Areas for improvement:
- [Specific issue 1]
- [Specific issue 2]

Suggestions:
- [Specific suggestion 1]
- [Specific suggestion 2]

Grade: [75-90]/100
```

### Needs Significant Improvement
```
Your submission shows effort, but there are significant issues
that need to be addressed.

Issues found:
- [Major issue 1]
- [Major issue 2]

Please review:
- [Concept to review 1]
- [Concept to review 2]

I recommend:
- [Specific action 1]
- [Specific action 2]

Please see me during office hours if you need help.

Grade: [50-75]/100
```

## Time Estimates

- Automated testing: 5 minutes
- Code review: 10 minutes
- Analysis review: 5 minutes
- Feedback: 5 minutes
- **Total per student: ~25 minutes**

For a class of 30 students: ~12.5 hours of grading
```

---

These instructor notes provide comprehensive guidance while remaining hidden from students in the `.instructor/` directory.
