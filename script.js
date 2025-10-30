// ==========================================
// VOLTAGE CALCULATOR - SCRIPT.JS
// Version 1.0
// ==========================================

// ==========================================
// CONFIGURATION
// ==========================================
const CONFIG = {
  DECIMAL_PLACES: 4,
  MIN_VALUE: 0,
  MAX_VALUE: 1e12, // 1 trillion (prevents overflow)
};

// ==========================================
// STATE MANAGEMENT
// ==========================================
let currentMode = 'voltage';
let lastResult = null;

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
  // Add Enter key support for all inputs
  const inputs = document.querySelectorAll('.input');
  inputs.forEach(input => {
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        calculate();
      }
    });
  });
  
  console.log('✅ Voltage Calculator initialized');
});

// ==========================================
// MODE SWITCHING
// ==========================================
function switchMode() {
  const modeSelect = document.getElementById('calculationMode');
  currentMode = modeSelect.value;
  
  // Hide all input sections
  document.getElementById('voltageInputs').style.display = 'none';
  document.getElementById('currentInputs').style.display = 'none';
  document.getElementById('resistanceInputs').style.display = 'none';
  document.getElementById('powerInputs').style.display = 'none';
  
  // Show selected input section
  switch(currentMode) {
    case 'voltage':
      document.getElementById('voltageInputs').style.display = 'grid';
      break;
    case 'current':
      document.getElementById('currentInputs').style.display = 'grid';
      break;
    case 'resistance':
      document.getElementById('resistanceInputs').style.display = 'grid';
      break;
    case 'power':
      document.getElementById('powerInputs').style.display = 'grid';
      break;
  }
  
  // Clear results and errors
  hideResults();
  hideError();
  
  console.log(`🔄 Mode switched to: ${currentMode}`);
}

// ==========================================
// CALCULATION FUNCTION
// ==========================================
function calculate() {
  try {
    hideError();
    
    let result;
    switch(currentMode) {
      case 'voltage':
        result = calculateVoltage();
        break;
      case 'current':
        result = calculateCurrent();
        break;
      case 'resistance':
        result = calculateResistance();
        break;
      case 'power':
        result = calculatePower();
        break;
      default:
        throw new Error('Invalid calculation mode');
    }
    
    if (result.success) {
      displayResult(result);
      lastResult = result;
    } else {
      showError(result.error);
    }
    
  } catch (error) {
    showError('An unexpected error occurred. Please check your inputs and try again.');
    console.error('Calculation error:', error);
  }
}

// ==========================================
// VOLTAGE CALCULATION (V = I × R)
// ==========================================
function calculateVoltage() {
  const current = parseFloat(document.getElementById('current').value);
  const resistance = parseFloat(document.getElementById('resistance').value);
  
  // Validation
  const errors = [];
  
  if (!isValidNumber(current)) {
    errors.push('Please enter a valid current value');
  } else if (current < 0) {
    errors.push('Current cannot be negative');
  }
  
  if (!isValidNumber(resistance)) {
    errors.push('Please enter a valid resistance value');
  } else if (resistance < 0) {
    errors.push('Resistance cannot be negative');
  }
  
  if (errors.length > 0) {
    return { success: false, error: errors.join('<br>') };
  }
  
  // Calculate voltage: V = I × R
  const voltage = current * resistance;
  
  // Check for overflow
  if (!isFinite(voltage) || voltage > CONFIG.MAX_VALUE) {
    return { success: false, error: 'Calculation resulted in an overflow. Please use smaller values.' };
  }
  
  // Calculate additional values
  const power = voltage * current; // P = V × I
  
  return {
    success: true,
    type: 'voltage',
    value: voltage,
    unit: 'V',
    formula: `V = I × R = ${formatNumber(current)} A × ${formatNumber(resistance)} Ω`,
    additionalInfo: [
      { label: 'Current (I)', value: `${formatNumber(current)} A` },
      { label: 'Resistance (R)', value: `${formatNumber(resistance)} Ω` },
      { label: 'Power (P)', value: `${formatNumber(power)} W` },
      { label: 'Power (mW)', value: `${formatNumber(power * 1000)} mW` }
    ]
  };
}

// ==========================================
// CURRENT CALCULATION (I = V / R)
// ==========================================
function calculateCurrent() {
  const voltage = parseFloat(document.getElementById('voltage1').value);
  const resistance = parseFloat(document.getElementById('resistance1').value);
  
  // Validation
  const errors = [];
  
  if (!isValidNumber(voltage)) {
    errors.push('Please enter a valid voltage value');
  } else if (voltage < 0) {
    errors.push('Voltage cannot be negative');
  }
  
  if (!isValidNumber(resistance)) {
    errors.push('Please enter a valid resistance value');
  } else if (resistance <= 0) {
    errors.push('Resistance must be greater than zero (cannot divide by zero)');
  }
  
  if (errors.length > 0) {
    return { success: false, error: errors.join('<br>') };
  }
  
  // Calculate current: I = V / R
  const current = voltage / resistance;
  
  // Check for overflow
  if (!isFinite(current) || current > CONFIG.MAX_VALUE) {
    return { success: false, error: 'Calculation resulted in an overflow. Please use smaller values.' };
  }
  
  // Calculate additional values
  const power = voltage * current; // P = V × I
  
  return {
    success: true,
    type: 'current',
    value: current,
    unit: 'A',
    formula: `I = V / R = ${formatNumber(voltage)} V / ${formatNumber(resistance)} Ω`,
    additionalInfo: [
      { label: 'Voltage (V)', value: `${formatNumber(voltage)} V` },
      { label: 'Resistance (R)', value: `${formatNumber(resistance)} Ω` },
      { label: 'Power (P)', value: `${formatNumber(power)} W` },
      { label: 'Current (mA)', value: `${formatNumber(current * 1000)} mA` }
    ]
  };
}

// ==========================================
// RESISTANCE CALCULATION (R = V / I)
// ==========================================
function calculateResistance() {
  const voltage = parseFloat(document.getElementById('voltage2').value);
  const current = parseFloat(document.getElementById('current2').value);
  
  // Validation
  const errors = [];
  
  if (!isValidNumber(voltage)) {
    errors.push('Please enter a valid voltage value');
  } else if (voltage < 0) {
    errors.push('Voltage cannot be negative');
  }
  
  if (!isValidNumber(current)) {
    errors.push('Please enter a valid current value');
  } else if (current <= 0) {
    errors.push('Current must be greater than zero (cannot divide by zero)');
  }
  
  if (errors.length > 0) {
    return { success: false, error: errors.join('<br>') };
  }
  
  // Calculate resistance: R = V / I
  const resistance = voltage / current;
  
  // Check for overflow
  if (!isFinite(resistance) || resistance > CONFIG.MAX_VALUE) {
    return { success: false, error: 'Calculation resulted in an overflow. Please use smaller values.' };
  }
  
  // Calculate additional values
  const power = voltage * current; // P = V × I
  
  return {
    success: true,
    type: 'resistance',
    value: resistance,
    unit: 'Ω',
    formula: `R = V / I = ${formatNumber(voltage)} V / ${formatNumber(current)} A`,
    additionalInfo: [
      { label: 'Voltage (V)', value: `${formatNumber(voltage)} V` },
      { label: 'Current (I)', value: `${formatNumber(current)} A` },
      { label: 'Power (P)', value: `${formatNumber(power)} W` },
      { label: 'Resistance (kΩ)', value: `${formatNumber(resistance / 1000)} kΩ` }
    ]
  };
}

// ==========================================
// POWER CALCULATION (P = V × I)
// ==========================================
function calculatePower() {
  const voltage = parseFloat(document.getElementById('voltage3').value);
  const current = parseFloat(document.getElementById('current3').value);
  
  // Validation
  const errors = [];
  
  if (!isValidNumber(voltage)) {
    errors.push('Please enter a valid voltage value');
  } else if (voltage < 0) {
    errors.push('Voltage cannot be negative');
  }
  
  if (!isValidNumber(current)) {
    errors.push('Please enter a valid current value');
  } else if (current < 0) {
    errors.push('Current cannot be negative');
  }
  
  if (errors.length > 0) {
    return { success: false, error: errors.join('<br>') };
  }
  
  // Calculate power: P = V × I
  const power = voltage * current;
  
  // Check for overflow
  if (!isFinite(power) || power > CONFIG.MAX_VALUE) {
    return { success: false, error: 'Calculation resulted in an overflow. Please use smaller values.' };
  }
  
  // Calculate additional values
  const resistance = current > 0 ? voltage / current : 0; // R = V / I
  
  return {
    success: true,
    type: 'power',
    value: power,
    unit: 'W',
    formula: `P = V × I = ${formatNumber(voltage)} V × ${formatNumber(current)} A`,
    additionalInfo: [
      { label: 'Voltage (V)', value: `${formatNumber(voltage)} V` },
      { label: 'Current (I)', value: `${formatNumber(current)} A` },
      { label: 'Resistance (R)', value: `${formatNumber(resistance)} Ω` },
      { label: 'Power (mW)', value: `${formatNumber(power * 1000)} mW` },
      { label: 'Power (kW)', value: `${formatNumber(power / 1000)} kW` }
    ]
  };
}

// ==========================================
// VALIDATION FUNCTIONS
// ==========================================
function isValidNumber(value) {
  return !isNaN(value) && value !== null && value !== '' && isFinite(value);
}

// ==========================================
// DISPLAY FUNCTIONS
// ==========================================
function displayResult(result) {
  const resultsSection = document.getElementById('results');
  const resultValue = document.getElementById('resultValue');
  const resultUnit = document.getElementById('resultUnit');
  const resultTitle = document.getElementById('resultTitle');
  const formulaUsed = document.getElementById('formulaUsed');
  const additionalInfo = document.getElementById('additionalInfo');
  
  // Update title based on calculation type
  const titles = {
    'voltage': '⚡ Voltage',
    'current': '🔋 Current',
    'resistance': '🎛️ Resistance',
    'power': '⚙️ Power'
  };
  resultTitle.textContent = titles[result.type] || 'Result';
  
  // Display main result
  resultValue.textContent = formatNumber(result.value, CONFIG.DECIMAL_PLACES);
  resultUnit.textContent = result.unit;
  
  // Display formula
  formulaUsed.textContent = result.formula;
  
  // Display additional information
  additionalInfo.innerHTML = '';
  result.additionalInfo.forEach(info => {
    const infoItem = document.createElement('div');
    infoItem.className = 'info-item';
    infoItem.innerHTML = `
      <span class="info-label">${info.label}:</span>
      <span class="info-value">${info.value}</span>
    `;
    additionalInfo.appendChild(infoItem);
  });
  
  // Show results section
  resultsSection.style.display = 'block';
  
  console.log('✅ Result displayed:', result);
}

function hideResults() {
  document.getElementById('results').style.display = 'none';
}

// ==========================================
// ERROR HANDLING
// ==========================================
function showError(message) {
  const errorSection = document.getElementById('errorSection');
  const errorMessage = document.getElementById('errorMessage');
  
  errorMessage.innerHTML = message;
  errorSection.style.display = 'block';
  hideResults();
  
  console.warn('⚠️ Error shown:', message);
}

function hideError() {
  document.getElementById('errorSection').style.display = 'none';
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function formatNumber(num, decimals = CONFIG.DECIMAL_PLACES) {
  if (!isFinite(num)) return '0';
  
  // Use scientific notation for very large or very small numbers
  if (Math.abs(num) >= 1e6 || (Math.abs(num) < 0.0001 && num !== 0)) {
    return num.toExponential(decimals);
  }
  
  return Number(num).toFixed(decimals);
}

// ==========================================
// COPY TO CLIPBOARD
// ==========================================
function copyResult() {
  if (!lastResult) return;
  
  const copyText = `${formatNumber(lastResult.value, CONFIG.DECIMAL_PLACES)} ${lastResult.unit}`;
  
  // Modern clipboard API
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(copyText)
      .then(() => {
        showCopyFeedback();
      })
      .catch(err => {
        console.error('Failed to copy:', err);
        fallbackCopy(copyText);
      });
  } else {
    fallbackCopy(copyText);
  }
}

function fallbackCopy(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  document.body.appendChild(textArea);
  textArea.select();
  
  try {
    document.execCommand('copy');
    showCopyFeedback();
  } catch (err) {
    console.error('Failed to copy:', err);
    alert('Failed to copy to clipboard');
  }
  
  document.body.removeChild(textArea);
}

function showCopyFeedback() {
  const copyIcon = document.getElementById('copyIcon');
  const originalIcon = copyIcon.textContent;
  
  copyIcon.textContent = '✅';
  
  setTimeout(() => {
    copyIcon.textContent = originalIcon;
  }, 2000);
  
  console.log('📋 Copied to clipboard');
}

// ==========================================
// RESET FUNCTION
// ==========================================
function reset() {
  // Clear all inputs
  const inputs = document.querySelectorAll('.input');
  inputs.forEach(input => {
    input.value = '';
  });
  
  // Hide results and errors
  hideResults();
  hideError();
  
  // Reset last result
  lastResult = null;
  
  console.log('🔄 Calculator reset');
}

// ==========================================
// CONSOLE WELCOME MESSAGE
// ==========================================
console.log(`
╔═══════════════════════════════════════╗
║   ⚡ VOLTAGE CALCULATOR v1.0 ⚡       ║
║   Built with EngineTools.ai           ║
║   Ready to calculate!                 ║
╚═══════════════════════════════════════╝
`);