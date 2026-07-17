(function () {
  var displayEl = document.getElementById('display');

  var state = {
    display: '0',
    pendingOperand: null, // number stored before operator was pressed
    pendingOperator: null, // '+', '-', '*', '/'
    justEvaluated: false, // true right after '=' was pressed
    freshEntry: true // true when next digit should start a new number
  };

  function render() {
    displayEl.textContent = state.display;
  }

  function inputDigit(d) {
    if (state.display === 'Error') {
      // Error state: any digit starts fresh
      state.display = d;
      state.pendingOperand = null;
      state.pendingOperator = null;
      state.justEvaluated = false;
      state.freshEntry = false;
      render();
      return;
    }

    if (state.freshEntry || state.justEvaluated) {
      state.display = d;
      state.freshEntry = false;
      state.justEvaluated = false;
    } else {
      if (state.display === '0') {
        state.display = d;
      } else {
        state.display = state.display + d;
      }
    }
    render();
  }

  function chooseOperator(op) {
    if (state.display === 'Error') {
      return;
    }
    // If there's already a pending operator and the user hasn't entered
    // a new number yet, just replace the operator.
    if (state.pendingOperator && state.freshEntry && !state.justEvaluated) {
      state.pendingOperator = op;
      render();
      return;
    }

    if (state.pendingOperator !== null && !state.freshEntry) {
      // chain: evaluate what's pending first
      var result = compute(state.pendingOperand, Number(state.display), state.pendingOperator);
      if (result === 'Error') {
        state.display = 'Error';
        state.pendingOperand = null;
        state.pendingOperator = null;
        state.freshEntry = true;
        state.justEvaluated = true;
        render();
        return;
      }
      state.pendingOperand = result;
      state.display = String(result);
    } else {
      state.pendingOperand = Number(state.display);
    }

    state.pendingOperator = op;
    state.freshEntry = true;
    state.justEvaluated = false;
    render();
  }

  function compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/':
        if (b === 0) return 'Error';
        return a / b;
      default: return b;
    }
  }

  function equals() {
    if (state.display === 'Error') {
      return;
    }
    if (state.pendingOperator === null || state.pendingOperand === null) {
      return;
    }
    var result = compute(state.pendingOperand, Number(state.display), state.pendingOperator);
    if (result === 'Error') {
      state.display = 'Error';
    } else {
      state.display = String(result);
    }
    state.pendingOperand = null;
    state.pendingOperator = null;
    state.freshEntry = true;
    state.justEvaluated = true;
    render();
  }

  function clear() {
    state.display = '0';
    state.pendingOperand = null;
    state.pendingOperator = null;
    state.justEvaluated = false;
    state.freshEntry = true;
    render();
  }

  document.querySelectorAll('.key').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var action = btn.getAttribute('data-action');
      if (action === 'digit') {
        inputDigit(btn.getAttribute('data-digit'));
      } else if (action === 'op') {
        chooseOperator(btn.getAttribute('data-op'));
      } else if (action === 'equals') {
        equals();
      } else if (action === 'clear') {
        clear();
      }
    });
  });

  // Expose read-only state for evidence capture (not a test backdoor:
  // no setters, just a snapshot of what's already rendered).
  window.__calc_state = function () {
    return { display: state.display };
  };

  render();
})();
