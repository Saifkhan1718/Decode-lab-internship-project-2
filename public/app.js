/**
 * Digital Craftsmanship: The Responsive Architecture Hub
 * JavaScript Logic (Vanilla JS - Frameworkless)
 */

document.addEventListener('DOMContentLoaded', () => {

  // API URL Configuration (Defaults to relative paths locally, or points to Render in production)
  const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? ''
    : 'https://decode-lab-internship-project-2.onrender.com';

  // ==========================================================================
  // 1. Initial State & DOM Elements Cache
  // ==========================================================================
  const body = document.getElementById('app-body');
  
  // Diagnostics Elements
  const valViewportClass = document.getElementById('val-viewport-class');
  const valScreenWidth = document.getElementById('val-screen-width');
  const valGrayscaleStatus = document.getElementById('val-grayscale-status');
  const apiStatusDot = document.getElementById('api-status-dot');
  const apiStatusText = document.getElementById('api-status-text');

  // Custom Task Elements
  const btnAddTask = document.getElementById('btn-add-task');
  const inputNewTask = document.getElementById('input-new-task');

  // Helper to visually update API connection status
  const updateApiStatus = (connected, statusMsg) => {
    if (!apiStatusDot || !apiStatusText) return;
    if (connected) {
      apiStatusDot.style.backgroundColor = '#78B1A0'; // teal/green
      apiStatusText.textContent = statusMsg || 'Connected';
    } else {
      apiStatusDot.style.backgroundColor = '#C36B6B'; // red
      apiStatusText.textContent = statusMsg || 'Offline';
    }
  };
  
  // Grayscale Button
  const btnGrayscaleToggle = document.getElementById('btn-grayscale-toggle');

  // Sandbox Elements
  const btnLayoutGrid = document.getElementById('btn-layout-grid');
  const btnLayoutFlex = document.getElementById('btn-layout-flex');
  const sliderGridGap = document.getElementById('slider-grid-gap');
  const valGridGap = document.getElementById('val-grid-gap');
  const selectCardCols = document.getElementById('select-card-cols');
  const inputItemCount = document.getElementById('input-item-count');
  const valItemCount = document.getElementById('val-item-count');
  const sandboxPreviewArea = document.getElementById('sandbox-preview-area');
  const sandboxCssCode = document.getElementById('sandbox-css-code');
  const previewWidthIndicator = document.getElementById('preview-width-indicator');

  // Empathy Elements
  const btnPersonaIntern = document.getElementById('btn-persona-intern');
  const btnPersonaMobile = document.getElementById('btn-persona-mobile');
  const btnPersonaA11y = document.getElementById('btn-persona-a11y');
  const selectNoteQuadrant = document.getElementById('select-note-quadrant');
  const inputNoteText = document.getElementById('input-note-text');
  const btnAddEmpathyNote = document.getElementById('btn-add-empathy-note');
  
  const notesSays = document.getElementById('notes-says');
  const notesThinks = document.getElementById('notes-thinks');
  const notesDoes = document.getElementById('notes-does');
  const notesFeels = document.getElementById('notes-feels');

  // Checklist Elements
  const checklistItemsArea = document.getElementById('checklist-items-area');
  const progressPercentageLabel = document.getElementById('progress-percentage-label');
  const svgRingFilled = document.getElementById('svg-ring-filled');
  const progressTextEvaluation = document.getElementById('progress-text-evaluation');
  const valMiniPercent = document.getElementById('val-mini-percent');
  const miniProgressBar = document.getElementById('mini-progress-bar');

  // Accessibility Elements
  const a11yDrawerPanel = document.getElementById('a11y-drawer-panel');
  const btnA11yTabToggle = document.getElementById('btn-a11y-tab-toggle');
  const btnA11yPanelClose = document.getElementById('btn-a11y-panel-close');
  const btnFontDecrease = document.getElementById('btn-font-decrease');
  const btnFontReset = document.getElementById('btn-font-reset');
  const btnFontIncrease = document.getElementById('btn-font-increase');
  const btnHighContrastToggle = document.getElementById('btn-high-contrast-toggle');
  const btnEnhancedFocusToggle = document.getElementById('btn-enhanced-focus-toggle');
  const btnAudioSpeakToggle = document.getElementById('btn-audio-speak-toggle');
  const btnThemeToggle = document.getElementById('btn-theme-toggle');

  // Navigation Links for single page highlight scrolling
  const desktopNavLinks = document.querySelectorAll('.nav-link');
  const bottomNavLinks = document.querySelectorAll('.bottom-nav-link');

  // State Variables
  let textMultiplier = 1.0;
  let layoutMode = 'grid'; // 'grid' or 'flex'
  let activeSpeech = false;
  
  // Default checklist definition
  const defaultTasks = [
    { id: 'task-research', text: 'Conduct user research & construct Empathy Map (Pillar 1)', completed: false },
    { id: 'task-grayscale', text: 'Verify layout structure works in Grayscale wireframe mode (Pillar 1)', completed: false },
    { id: 'task-semantics', text: 'Structure document with proper HTML5 landmark tags (Pillar 3)', completed: false },
    { id: 'task-grid', text: 'Build macro layout blueprint using CSS Grid (Pillar 3)', completed: false },
    { id: 'task-flexbox', text: 'Assemble micro header components & cards via CSS Flexbox (Pillar 3)', completed: false },
    { id: 'task-mobile-first', text: 'Set mobile-first styles with min-width queries (768px / 1024px) (Pillar 3)', completed: false },
    { id: 'task-wcag', text: 'Verify AAA WCAG accessibility standards & focus paths (Audit)', completed: false }
  ];

  // Empathy Personas data bank
  const personaTemplates = {
    intern: {
      says: ["I want to master web layouts without relying on heavy frontend frameworks.", "Is writing semantic HTML really that critical for AI parsers?"],
      thinks: ["Will I design a layout that breaks on standard tablets?", "Grounded aesthetics feel much warmer than sterile tech dashboards."],
      does: ["Toggles Grid/Flex views in the sandbox to compare reflow layouts.", "Tests color contrast ratios against white canvas guidelines."],
      feels: ["Excited to build robust templates, but nervous about strict WCAG audits.", "Proud of writing lean, framework-free code."]
    },
    mobile: {
      says: ["The website must load instantly on weak network connections.", "Everything needs to scale correctly when I rotate my smartphone."],
      thinks: ["Why do web developers design layouts primarily on wide monitors?", "If buttons are too small, my thumb touches two elements at once."],
      does: ["Uses landscape smartphone viewports to browse documentation.", "Pinch-zooms text contents if font sizing is rigid."],
      feels: ["Frustrated by rigid grids that bleed off the mobile viewport side.", "Relieved when page layouts reflow to a clean single column."]
    },
    a11y: {
      says: ["Proper landmarks like navigation and main sections act as my table of contents.", "Outline borders are my lighthouse on the screen."],
      thinks: ["Will I get trapped in a focus ring without an escape key route?", "Are these interactive charts actually readable by screen readers?"],
      does: ["Traverses buttons and cards using only the Tab and Enter keys.", "Magnifies fonts to 150% to read small form labels."],
      feels: ["Empowered when design elements are fully accessible.", "Alienated when interactive elements are built of sterile empty divs."]
    }
  };

  // ==========================================================================
  // 2. Viewport & Diagnostics Monitor (Pillar 3 Layout Auditing)
  // ==========================================================================
  const updateViewportDiagnostics = () => {
    const width = window.innerWidth;
    valScreenWidth.textContent = `${width}px`;
    previewWidthIndicator.textContent = `Viewport Width: ${width}px`;
    
    let viewportClass = 'Mobile';
    if (width >= 1024) {
      viewportClass = 'Desktop';
    } else if (width >= 768) {
      viewportClass = 'Tablet';
    }
    
    valViewportClass.textContent = viewportClass;
  };

  window.addEventListener('resize', updateViewportDiagnostics);
  updateViewportDiagnostics(); // Initial invoke

  // Highlight navigation links on scroll / click
  const setNavHighlight = (targetId) => {
    const cleanId = targetId.startsWith('#') ? targetId : `#${targetId}`;
    
    desktopNavLinks.forEach(link => {
      if (link.getAttribute('href') === cleanId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    bottomNavLinks.forEach(link => {
      if (link.getAttribute('href') === cleanId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };

  // Listen to bottom navigation tab clicks to scroll into sections smoothly
  const bindNavClick = (link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        const offset = 80; // account for header height
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = targetElement.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        setNavHighlight(targetId);
      }
    });
  };

  desktopNavLinks.forEach(bindNavClick);
  bottomNavLinks.forEach(bindNavClick);

  // Scroll spy to update nav indicator state
  window.addEventListener('scroll', () => {
    const sections = ['hero', 'toolkit-sandbox', 'empathy-map', 'checklist'];
    let currentActive = 'hero';

    for (const sectionId of sections) {
      const el = document.getElementById(sectionId);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 150) {
          currentActive = sectionId;
        }
      }
    }
    setNavHighlight(currentActive);
  });

  // ==========================================================================
  // 3. Grayscale Mode Toggle (Pillar 1 Wireframe Audits)
  // ==========================================================================
  const toggleGrayscale = () => {
    const isActive = body.classList.toggle('grayscale-active');
    valGrayscaleStatus.textContent = isActive ? 'Active' : 'Inactive';
    btnGrayscaleToggle.setAttribute('aria-pressed', isActive);
    
    if (isActive) {
      btnGrayscaleToggle.classList.add('active');
      btnGrayscaleToggle.style.backgroundColor = 'var(--color-mocha-dark)';
      btnGrayscaleToggle.style.color = 'var(--color-white)';
    } else {
      btnGrayscaleToggle.classList.remove('active');
      btnGrayscaleToggle.style.backgroundColor = '';
      btnGrayscaleToggle.style.color = '';
    }

    // Speak announcement if narration is active
    speakText(isActive ? "Grayscale Wireframe Mode enabled. Checking layout structures in black and white." : "Grayscale mode disabled.");
  };

  btnGrayscaleToggle.addEventListener('click', toggleGrayscale);

  // ==========================================================================
  // 4. Macro/Micro Layout Sandbox Logic
  // ==========================================================================
  const demoItems = [
    { title: "HTML5 Structure", text: "Infrastructure of modern web design, mapping out semantic landmarks for search crawlers and parser AIs." },
    { title: "CSS3 Aesthetics", text: "The skin layer covering grid elements with warm color design tokens and container media queries." },
    { title: "JavaScript Logic", text: "Interactive functional logic handling UI changes, browser caches, and accessibility engines." },
    { title: "A11y Guidelines", text: "Strict WCAG AAA compliance outlines providing universal accessibility for keyboard and speech reader agents." },
    { title: "Grounded Theme", text: "2025 warmth aesthetics using Mocha Mousse, Moonlit Grey, and Ethereal Blue palettes." },
    { title: "Mobile Reflows", text: "Fluid layout strategies built using media query clamps scaling seamlessly across screen sizes." }
  ];

  const updateSandbox = () => {
    const gap = sliderGridGap.value;
    const cols = selectCardCols.value;
    const count = parseInt(inputItemCount.value);

    valGridGap.textContent = `${gap}px`;
    valItemCount.textContent = `${count} Cards`;

    // Re-populate container elements
    sandboxPreviewArea.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const item = demoItems[i % demoItems.length];
      const card = document.createElement('div');
      card.className = 'sandbox-demo-card';
      card.setAttribute('tabindex', '0');
      
      // Accessibility Screen Reader Helper Label
      card.setAttribute('aria-label', `Sandbox Demo Element ${i + 1}: ${item.title}. ${item.text}`);
      
      card.innerHTML = `
        <span class="wireframe-label">div.card</span>
        <h4>${item.title}</h4>
        <p>${item.text}</p>
      `;

      // Narrator listener
      card.addEventListener('click', () => {
        if (activeSpeech) {
          speakText(`${item.title}. ${item.text}`);
        }
      });

      sandboxPreviewArea.appendChild(card);
    }

    // Apply layout modes
    if (layoutMode === 'grid') {
      sandboxPreviewArea.style.display = 'grid';
      sandboxPreviewArea.style.flexDirection = '';
      sandboxPreviewArea.style.flexWrap = '';
      sandboxPreviewArea.style.gridTemplateColumns = cols;
      sandboxPreviewArea.style.gap = `${gap}px`;

      btnLayoutGrid.classList.add('active');
      btnLayoutGrid.setAttribute('aria-pressed', 'true');
      btnLayoutFlex.classList.remove('active');
      btnLayoutFlex.setAttribute('aria-pressed', 'false');

      // Update generated CSS display
      sandboxCssCode.textContent = 
`.sandbox-preview-container {
  display: grid;
  grid-template-columns: ${cols};
  gap: ${gap}px;
  border-radius: var(--border-radius-md);
  background-color: var(--color-cream);
}`;
    } else {
      sandboxPreviewArea.style.display = 'flex';
      sandboxPreviewArea.style.gridTemplateColumns = '';
      sandboxPreviewArea.style.flexDirection = 'row';
      sandboxPreviewArea.style.flexWrap = 'wrap';
      sandboxPreviewArea.style.gap = `${gap}px`;

      btnLayoutFlex.classList.add('active');
      btnLayoutFlex.setAttribute('aria-pressed', 'true');
      btnLayoutGrid.classList.remove('active');
      btnLayoutGrid.setAttribute('aria-pressed', 'false');

      sandboxCssCode.textContent = 
`.sandbox-preview-container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${gap}px;
  border-radius: var(--border-radius-md);
  background-color: var(--color-cream);
}
.sandbox-preview-container > .card {
  flex: 1 1 calc(50% - ${gap}px); /* Fluid flex columns */
}`;
    }
  };

  btnLayoutGrid.addEventListener('click', () => {
    layoutMode = 'grid';
    updateSandbox();
  });

  btnLayoutFlex.addEventListener('click', () => {
    layoutMode = 'flex';
    updateSandbox();
  });

  sliderGridGap.addEventListener('input', updateSandbox);
  selectCardCols.addEventListener('change', updateSandbox);
  inputItemCount.addEventListener('input', updateSandbox);

  // Initialize sandbox area
  updateSandbox();

  // ==========================================================================
  // 5. Empathy Map Interactive Panel (Pillar 1 Grounded Research)
  // ==========================================================================
  const renderEmpathyNotes = async (personaKey) => {
    // Clear quadrant areas
    notesSays.innerHTML = '';
    notesThinks.innerHTML = '';
    notesDoes.innerHTML = '';
    notesFeels.innerHTML = '';

    let data = [];
    try {
      const response = await fetch(`${API_BASE_URL}/api/empathy-notes?persona=${personaKey}`);
      if (!response.ok) throw new Error('API server returned error');
      data = await response.json();
      updateApiStatus(true, 'Connected');
    } catch (error) {
      console.warn('Backend API offline, falling back to static templates:', error);
      updateApiStatus(false, 'Offline (Local Cache)');
      // Fallback: build template notes array
      const localTemplate = personaTemplates[personaKey];
      if (localTemplate) {
        Object.keys(localTemplate).forEach(quadrant => {
          localTemplate[quadrant].forEach(text => {
            data.push({ id: 'fallback-' + Math.random(), persona: personaKey, quadrant, text });
          });
        });
      }
    }

    const createNoteElement = (id, text, quadrant) => {
      const note = document.createElement('div');
      note.className = 'sticky-note';
      
      const textSpan = document.createElement('span');
      textSpan.className = 'sticky-text';
      textSpan.textContent = text;
      
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn-delete-note';
      deleteBtn.setAttribute('aria-label', 'Delete research sticky note');
      deleteBtn.setAttribute('title', 'Delete Note');
      deleteBtn.innerHTML = '&times;';
      
      note.appendChild(textSpan);
      note.appendChild(deleteBtn);

      // Delete action listener
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (id.toString().startsWith('fallback-')) {
          note.remove();
          speakText("Note deleted from research board locally.");
          return;
        }
        try {
          const response = await fetch(`${API_BASE_URL}/api/empathy-notes/${id}`, { method: 'DELETE' });
          if (response.ok) {
            note.remove();
            speakText("Note deleted from research board.");
            updateApiStatus(true, 'Connected');
          } else {
            alert("Failed to delete note from server.");
          }
        } catch (err) {
          console.error('Error deleting empathy note:', err);
          note.remove();
        }
      });

      return note;
    };

    // Populate notes in each quadrant container
    data.forEach(item => {
      const container = document.getElementById(`notes-${item.quadrant}`);
      if (container) {
        container.appendChild(createNoteElement(item.id, item.text, item.quadrant));
      }
    });
  };

  // Bind persona switches
  const handlePersonaSwitch = (activeBtn, key) => {
    [btnPersonaIntern, btnPersonaMobile, btnPersonaA11y].forEach(btn => {
      btn.classList.remove('active');
    });
    activeBtn.classList.add('active');
    renderEmpathyNotes(key);
    speakText(`Persona configuration switched to ${activeBtn.textContent}`);
  };

  btnPersonaIntern.addEventListener('click', () => handlePersonaSwitch(btnPersonaIntern, 'intern'));
  btnPersonaMobile.addEventListener('click', () => handlePersonaSwitch(btnPersonaMobile, 'mobile'));
  btnPersonaA11y.addEventListener('click', () => handlePersonaSwitch(btnPersonaA11y, 'a11y'));

  // Handle manual additions
  btnAddEmpathyNote.addEventListener('click', async (e) => {
    e.preventDefault();
    const text = inputNoteText.value.trim();
    const quadrant = selectNoteQuadrant.value;
    const activePersonaBtn = document.querySelector('.btn-persona.active');
    const persona = activePersonaBtn ? activePersonaBtn.getAttribute('data-persona') : 'intern';

    if (!text) {
      alert("Please enter research findings first!");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/empathy-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona, quadrant, text })
      });

      if (!response.ok) {
        const errData = await response.json();
        alert(errData.message || "Failed to save note to server.");
        return;
      }

      // Reload notes for active persona
      renderEmpathyNotes(persona);
      speakText(`New note added to ${quadrant} quadrant.`);
      inputNoteText.value = ''; // clear input
      updateApiStatus(true, 'Connected');
    } catch (err) {
      console.warn("API error adding note, appending locally:", err);
      // Local fallback
      const targetContainer = document.getElementById(`notes-${quadrant}`);
      if (targetContainer) {
        const note = createNoteElement('fallback-' + Date.now(), text, quadrant);
        targetContainer.appendChild(note);
        speakText(`New note added to ${quadrant} quadrant locally.`);
        inputNoteText.value = '';
      }
    }
  });

  // Load first persona default
  renderEmpathyNotes('intern');

  // ==========================================================================
  // 6. Intern Onboarding Checklist Engine (Local Storage & API Integrated)
  // ==========================================================================
  let tasks = [];

  const loadTasksState = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`);
      if (!response.ok) throw new Error('API server returned error');
      tasks = await response.json();
      updateApiStatus(true, 'Connected');
    } catch (error) {
      console.warn('Backend API offline, falling back to localStorage cache:', error);
      updateApiStatus(false, 'Offline (Local Cache)');
      const cached = localStorage.getItem('decodelabs-tasks');
      if (cached) {
        try {
          tasks = JSON.parse(cached);
        } catch (e) {
          tasks = [...defaultTasks];
        }
      } else {
        tasks = [...defaultTasks];
      }
    }
    buildChecklistItems();
    calculateProgress();
  };

  const saveTasksState = () => {
    localStorage.setItem('decodelabs-tasks', JSON.stringify(tasks));
  };

  const calculateProgress = () => {
    if (tasks.length === 0) {
      progressPercentageLabel.textContent = `0%`;
      valMiniPercent.textContent = `0%`;
      miniProgressBar.style.width = `0%`;
      svgRingFilled.style.strokeDashoffset = 377;
      progressTextEvaluation.textContent = "No tasks listed. Add custom checklist tasks to begin!";
      return;
    }

    const completedCount = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    const percent = Math.round((completedCount / total) * 100);

    // Update layout visuals
    progressPercentageLabel.textContent = `${percent}%`;
    valMiniPercent.textContent = `${percent}%`;
    miniProgressBar.style.width = `${percent}%`;

    // Circumference of SVG ring is 2 * PI * r = 2 * 3.14159 * 60 = 377
    const circ = 377;
    const offset = circ - (percent / 100) * circ;
    svgRingFilled.style.strokeDashoffset = offset;

    // Assessment text logic
    let appraisal = "Dashboard loaded. Check items to complete the design blueprint!";
    if (percent === 100) {
      appraisal = "Execution score: 100%! The responsive architecture meets all semantic and accessibility standards. Great work Intern!";
    } else if (percent >= 70) {
      appraisal = "Excellent layout foundation. Review high-contrast and spacing variables to maximize WCAG score.";
    } else if (percent >= 40) {
      appraisal = "Semantics look good. Ensure macro layouts utilize responsive CSS Grid properties before mobile audits.";
    }

    progressTextEvaluation.textContent = appraisal;
  };

  const buildChecklistItems = () => {
    checklistItemsArea.innerHTML = '';
    
    tasks.forEach((task, index) => {
      const li = document.createElement('li');
      li.className = `checklist-item ${task.completed ? 'checked' : ''}`;
      li.setAttribute('tabindex', '0');
      li.setAttribute('role', 'checkbox');
      li.setAttribute('aria-checked', task.completed ? 'true' : 'false');
      li.setAttribute('id', `item-${task.id}`);

      li.innerHTML = `
        <div class="checklist-checkbox-wrapper">
          <input type="checkbox" class="checklist-checkbox" id="check-${task.id}" ${task.completed ? 'checked' : ''} tabindex="-1">
        </div>
        <span class="checklist-item-text" style="flex-grow: 1;">${task.text}</span>
        <button class="btn-delete-task" aria-label="Delete task '${task.text}'" title="Delete Task" style="background: none; border: none; color: var(--color-mocha-light); cursor: pointer; font-size: 1.4rem; font-weight: bold; padding: 0 10px; margin-left: auto; transition: color 0.2s ease;">&times;</button>
      `;

      // Event listener for toggle actions
      const toggleTask = async () => {
        const nextState = !task.completed;
        // Optimistic UI toggle
        task.completed = nextState;
        li.classList.toggle('checked', task.completed);
        li.setAttribute('aria-checked', task.completed ? 'true' : 'false');
        const checkbox = li.querySelector('.checklist-checkbox');
        checkbox.checked = task.completed;
        calculateProgress();

        // Server sync
        try {
          const response = await fetch(`${API_BASE_URL}/api/tasks/${task.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: nextState })
          });
          if (!response.ok) throw new Error('Failed server update');
          updateApiStatus(true, 'Connected');
        } catch (err) {
          console.warn('Backend connection offline, updated locally:', err);
          updateApiStatus(false, 'Offline (Local Cache)');
          saveTasksState();
        }
        speakText(`${task.completed ? 'Completed' : 'Unchecked'}: ${task.text}`);
      };

      // Add delete button event listener
      const deleteBtn = li.querySelector('.btn-delete-task');
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation(); // prevent triggering toggleTask
        // Optimistic UI deletion
        tasks = tasks.filter(t => t.id !== task.id);
        li.remove();
        calculateProgress();

        // Server delete
        try {
          const response = await fetch(`${API_BASE_URL}/api/tasks/${task.id}`, { method: 'DELETE' });
          if (!response.ok) throw new Error('Failed server delete');
          updateApiStatus(true, 'Connected');
          speakText(`Deleted task: ${task.text}`);
        } catch (err) {
          console.warn('Backend offline, deleted locally:', err);
          updateApiStatus(false, 'Offline (Local Cache)');
          saveTasksState();
        }
      });

      // Hover styling for delete button
      deleteBtn.addEventListener('mouseover', () => deleteBtn.style.color = 'var(--color-mocha-dark)');
      deleteBtn.addEventListener('mouseout', () => deleteBtn.style.color = 'var(--color-mocha-light)');

      li.addEventListener('click', toggleTask);
      li.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          toggleTask();
        }
      });

      checklistItemsArea.appendChild(li);
    });
  };

  // Add event listener for adding custom tasks
  if (btnAddTask && inputNewTask) {
    const handleAddTask = async (e) => {
      e.preventDefault();
      const text = inputNewTask.value.trim();
      if (!text) {
        alert("Please enter a task description!");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text })
        });

        if (!response.ok) {
          const errData = await response.json();
          alert(errData.message || "Failed to create task on server.");
          return;
        }

        const newTask = await response.json();
        tasks.push(newTask);
        inputNewTask.value = '';
        buildChecklistItems();
        calculateProgress();
        speakText(`Task added to onboarding board: ${text}`);
        updateApiStatus(true, 'Connected');
      } catch (err) {
        console.warn("API error adding task, caching locally:", err);
        // Caching locally fallback
        const localTask = {
          id: 'task-' + Date.now(),
          text,
          completed: false
        };
        tasks.push(localTask);
        inputNewTask.value = '';
        buildChecklistItems();
        calculateProgress();
        saveTasksState();
        speakText(`Task added locally: ${text}`);
      }
    };

    btnAddTask.addEventListener('click', handleAddTask);
    inputNewTask.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleAddTask(e);
      }
    });
  }

  // Start checklist calculations
  loadTasksState();

  // ==========================================================================
  // 7. Accessibility Suite Tools (WCAG 2.1 Audits)
  // ==========================================================================
  
  // Font scale magnification
  const applyFontScale = () => {
    document.documentElement.style.setProperty('--text-multiplier', textMultiplier);
  };

  btnFontDecrease.addEventListener('click', () => {
    if (textMultiplier > 0.8) {
      textMultiplier -= 0.1;
      applyFontScale();
      speakText(`Text size decreased to ${Math.round(textMultiplier * 100)} percent`);
    }
  });

  btnFontReset.addEventListener('click', () => {
    textMultiplier = 1.0;
    applyFontScale();
    speakText("Text size reset to normal.");
  });

  btnFontIncrease.addEventListener('click', () => {
    if (textMultiplier < 1.6) {
      textMultiplier += 0.1;
      applyFontScale();
      speakText(`Text size increased to ${Math.round(textMultiplier * 100)} percent`);
    }
  });

  // Toggle Accessibility Drawer
  const toggleA11yDrawer = () => {
    const isOpen = a11yDrawerPanel.classList.toggle('open');
    btnA11yTabToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (isOpen) {
      btnA11yPanelClose.focus();
    } else {
      btnA11yTabToggle.focus();
    }
  };

  btnA11yTabToggle.addEventListener('click', toggleA11yDrawer);
  btnA11yPanelClose.addEventListener('click', toggleA11yDrawer);

  // High Contrast Option
  btnHighContrastToggle.addEventListener('click', () => {
    const isHC = body.classList.toggle('high-contrast');
    btnHighContrastToggle.setAttribute('aria-pressed', isHC);
    btnHighContrastToggle.classList.toggle('active', isHC);
    btnHighContrastToggle.textContent = isHC ? "Disable High Contrast" : "Enable High Contrast Mode";
    speakText(isHC ? "High contrast mode activated. Black and white overrides enabled." : "High contrast mode deactivated.");
  });

  // Highlight Focus Outlines
  btnEnhancedFocusToggle.addEventListener('click', () => {
    const isFocus = body.classList.toggle('enhanced-focus');
    btnEnhancedFocusToggle.setAttribute('aria-pressed', isFocus);
    btnEnhancedFocusToggle.classList.toggle('active', isFocus);
    btnEnhancedFocusToggle.textContent = isFocus ? "Disable Focus Highlight" : "Highlight Active Focus Element";
    speakText(isFocus ? "Enhanced keyboard outlines enabled." : "Focus outlines reset.");
  });

  // Audio speech synthesis helper
  btnAudioSpeakToggle.addEventListener('click', () => {
    activeSpeech = !activeSpeech;
    btnAudioSpeakToggle.setAttribute('aria-pressed', activeSpeech);
    btnAudioSpeakToggle.classList.toggle('active', activeSpeech);
    btnAudioSpeakToggle.textContent = activeSpeech ? "Disable Sound Narrator" : "Enable Sound Narrator";
    
    if (activeSpeech) {
      speakText("Sound Narrator is active. Click on cards or elements to read aloud.");
    } else {
      // Cancel speech synthesis
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
  });

  // Utility speech engine
  function speakText(phrase) {
    if (!window.speechSynthesis) return;
    
    // Stop ongoing phrases
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.rate = 1.0;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  // ==========================================================================
  // 8. Grounded Theme Mode (Light / Dark) Toggle
  // ==========================================================================
  const toggleTheme = () => {
    const isDark = body.classList.toggle('dark-mode');
    
    // Change toggle button icon content if needed or animate
    if (isDark) {
      btnThemeToggle.innerHTML = `
        <!-- Sun Icon SVG -->
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-icon-light"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93.7.7"/><path d="m17.66 17.66.7.7"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-.7.7"/><path d="m19.07 4.93-.7.7"/></svg>
      `;
      speakText("Dark mode active.");
    } else {
      btnThemeToggle.innerHTML = `
        <!-- Moon Icon SVG -->
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-icon-dark"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      `;
      speakText("Light mode active.");
    }
  };

  btnThemeToggle.addEventListener('click', toggleTheme);

});
