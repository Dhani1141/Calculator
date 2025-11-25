let currentInput = '0';
let previousInput = '';
let operation = null;
let shouldResetDisplay = false;
let expression = ''; // Store the full expression for calculation

// Display element
const display = document.getElementById('display');

// Update display
function updateDisplay() {
    display.textContent = currentInput;
}

// Append to display
function appendToDisplay(value) {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    
    if (value === '.' && currentInput.includes('.')) {
        return; // Prevent multiple decimal points
    }
    
    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else {
        currentInput += value;
    }
    
    updateDisplay();
}

// Clear display
function clearDisplay() {
    currentInput = '0';
    previousInput = '';
    operation = null;
    shouldResetDisplay = false;
    expression = '';
    updateDisplay();
}

// Backspace
function backspace() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

// Set operation
function setOperation(op) {
    // Don't auto-calculate, just set the operation
    // User will press = to calculate
    
    // Build expression string
    if (expression === '') {
        expression = currentInput;
    } else {
        // If there's already an expression, add current input
        expression += ' ' + currentInput;
    }
    
    // Add operator to expression
    expression += ' ' + op;
    
    previousInput = currentInput;
    operation = op;
    shouldResetDisplay = true;
}

// Calculate result
function calculate() {
    if (operation === null || previousInput === '') {
        return;
    }
    
    // Complete the expression with current input
    let fullExpression = expression;
    if (fullExpression === '') {
        // If no expression built yet (single operation), use previousInput and currentInput
        fullExpression = `${previousInput} ${operation} ${currentInput}`;
    } else {
        // Add the final number
        fullExpression += ' ' + currentInput;
    }
    
    // Evaluate the full expression
    let result;
    try {
        // Replace × with * and handle division by zero
        let evalExpression = fullExpression.replace(/×/g, '*').replace(/÷/g, '/');
        
        // Check for division by zero
        if (evalExpression.includes('/ 0') || evalExpression.includes('/0')) {
            alert('Cannot divide by zero!');
            clearDisplay();
            return;
        }
        
        // Evaluate the expression
        result = Function('"use strict"; return (' + evalExpression + ')')();
        
        // Format result
        result = parseFloat(result.toFixed(10));
    } catch (error) {
        alert('Invalid calculation!');
        clearDisplay();
        return;
    }
    
    // Store calculation for prank (use the full expression)
    const calculation = fullExpression;
    const finalResult = result.toString();
    
    // DON'T display result yet - show payment modal first!
    // User must pay before seeing the result
    
    // Reset for next operation
    previousInput = '';
    operation = null;
    shouldResetDisplay = true;
    expression = '';
    
    // Show payment modal immediately (before showing result)
    showPaymentModal(calculation, finalResult);
}

// Show payment modal
function showPaymentModal(calc, result) {
    const paymentModal = document.getElementById('paymentModal');
    paymentModal.classList.add('active');
    
    // Store calculation and result for later use
    paymentModal.dataset.calculation = calc;
    paymentModal.dataset.result = result;
}

// Close payment modal
function closePaymentModal() {
    const paymentModal = document.getElementById('paymentModal');
    paymentModal.classList.remove('active');
    
    // Reset calculator
    clearDisplay();
}

// Select plan
function selectPlan(planType) {
    const paymentModal = document.getElementById('paymentModal');
    const calculation = paymentModal.dataset.calculation;
    const result = paymentModal.dataset.result;
    
    // Check which payment method is selected
    const selectedPayment = document.querySelector('input[name="payment"]:checked').value;
    
    // Hide payment modal
    paymentModal.classList.remove('active');
    
    // If GoPay is selected, show QR code modal
    if (selectedPayment === 'gopay') {
        showGopayModal(calculation, result);
    } else {
        // Show processing modal for other payment methods
        showProcessingModal(calculation, result);
    }
}

// Show processing modal
function showProcessingModal(calc, result) {
    const processingModal = document.getElementById('processingModal');
    processingModal.classList.add('active');
    
    // Store calculation and result
    processingModal.dataset.calculation = calc;
    processingModal.dataset.result = result;
    
    // Simulate processing delay (3 seconds), then show payment success
    setTimeout(() => {
        processingModal.classList.remove('active');
        showPaymentSuccessModal(calc, result);
    }, 3000);
}

// Show payment success modal
function showPaymentSuccessModal(calc, result) {
    const paymentSuccessModal = document.getElementById('paymentSuccessModal');
    paymentSuccessModal.classList.add('active');
    
    // Store calculation and result
    paymentSuccessModal.dataset.calculation = calc;
    paymentSuccessModal.dataset.result = result;
    
    // Show success for 2 seconds, then show result
    setTimeout(() => {
        paymentSuccessModal.classList.remove('active');
        showResultModal(calc, result);
    }, 2000);
}

// Show result modal
function showResultModal(calc, result) {
    const resultModal = document.getElementById('resultModal');
    const resultBox = document.getElementById('resultBox');
    const calculationDisplay = document.getElementById('calculationDisplay');
    
    // Update calculation display and result
    calculationDisplay.textContent = calc;
    resultBox.textContent = result;
    
    resultModal.classList.add('active');
}

// Show GoPay QR Code Modal
function showGopayModal(calc, result) {
    const gopayModal = document.getElementById('gopayModal');
    const qrcodeContainer = document.getElementById('qrcode');
    const gopayNumber = document.getElementById('gopayNumber');
    
    // Get GoPay number from the payment option
    const gopayOption = document.querySelector('#gopay + label .expires');
    const number = gopayOption ? gopayOption.textContent : '085350607184';
    gopayNumber.textContent = number;
    
    // Clear previous QR code
    qrcodeContainer.innerHTML = '';
    
    // Generate QR code with GoPay payment link format
    // Format: gopay://transfer?phone=081234567890&amount=...
    // For simplicity, we'll use the number directly
    const qrData = `gopay://transfer?phone=${number}`;
    
    // Generate QR code using QRCode.js library
    try {
        new QRCode(qrcodeContainer, {
            text: qrData,
            width: 256,
            height: 256,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    } catch (error) {
        // Fallback if QRCode library is not loaded
        console.error('QR Code library not loaded:', error);
        qrcodeContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: #666;">QR Code akan muncul di sini<br>Nomor GoPay: ' + number + '</div>';
    }
    
    // Store calculation and result for later use
    gopayModal.dataset.calculation = calc;
    gopayModal.dataset.result = result;
    
    // Show modal
    gopayModal.classList.add('active');
}

// Close GoPay modal
function closeGopayModal() {
    const gopayModal = document.getElementById('gopayModal');
    gopayModal.classList.remove('active');
    
    // Reset calculator
    clearDisplay();
}

// Confirm GoPay payment
function confirmGopayPayment() {
    const gopayModal = document.getElementById('gopayModal');
    const calculation = gopayModal.dataset.calculation;
    const result = gopayModal.dataset.result;
    
    // Hide GoPay modal
    gopayModal.classList.remove('active');
    
    // Show processing modal
    showProcessingModal(calculation, result);
}

// Calculate again
function calculateAgain() {
    const resultModal = document.getElementById('resultModal');
    resultModal.classList.remove('active');
    
    // Reset calculator
    clearDisplay();
}

// Initialize display
updateDisplay();

