const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Paths for flat JSON databases
const TASKS_FILE = path.join(__dirname, '../data/tasks.json');
const NOTES_FILE = path.join(__dirname, '../data/empathy_notes.json');

// Serve the frontend app static files on /app
app.use('/app', express.static(path.join(__dirname, '../public')));

// Helper: Ensure database files exist
const initDatabases = () => {
  if (!fs.existsSync(path.dirname(TASKS_FILE))) {
    fs.mkdirSync(path.dirname(TASKS_FILE), { recursive: true });
  }
  if (!fs.existsSync(TASKS_FILE)) {
    fs.writeFileSync(TASKS_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(NOTES_FILE)) {
    fs.writeFileSync(NOTES_FILE, JSON.stringify([], null, 2));
  }
};
initDatabases();

// Helper functions for reading/writing task data
const readTasks = () => {
  try {
    const data = fs.readFileSync(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading tasks database:", error);
    return [];
  }
};

const writeTasks = (tasks) => {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Error writing tasks database:", error);
    return false;
  }
};

// Helper functions for reading/writing empathy map notes
const readNotes = () => {
  try {
    const data = fs.readFileSync(NOTES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading notes database:", error);
    return [];
  }
};

const writeNotes = (notes) => {
  try {
    fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Error writing notes database:", error);
    return false;
  }
};

// Simulated latency middleware to represent real-world network paths (Bridging Synaptic Gap)
app.use((req, res, next) => {
  // Allow query param ?delay=ms to override, default 150ms for realistic UI loading states
  const delay = parseInt(req.query.delay) || 150;
  setTimeout(next, delay);
});

// ============================================================================
// REST API ENDPOINTS: TASKS (CHECKLIST)
// ============================================================================

// GET /api/tasks: Retrieve all tasks
app.get('/api/tasks', (req, res) => {
  const tasks = readTasks();
  res.status(200).json(tasks);
});

// POST /api/tasks: Add a new task (Syntactic & Semantic validation)
app.post('/api/tasks', (req, res) => {
  const { text } = req.body;

  // 1. Syntactic Validation (Gatekeeper Rule)
  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({
      error: "Syntactic Validation Failed",
      message: "The task text must be a non-empty string."
    });
  }

  const tasks = readTasks();

  // 2. Semantic Validation (Business Logic check)
  const isDuplicate = tasks.some(task => task.text.toLowerCase() === text.trim().toLowerCase());
  if (isDuplicate) {
    return res.status(400).json({
      error: "Semantic Validation Failed",
      message: "A task with this description already exists. Duplicate checklist items are not permitted."
    });
  }

  const newTask = {
    id: 'task-' + Date.now(),
    text: text.trim(),
    completed: false
  };

  tasks.push(newTask);
  if (writeTasks(tasks)) {
    res.status(201).json(newTask);
  } else {
    res.status(500).json({ error: "Server Error", message: "Failed to persist task data." });
  }
});

// PUT /api/tasks/:id: Update task fields (toggle completed or edit text)
app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { text, completed } = req.body;

  const tasks = readTasks();
  const taskIndex = tasks.findIndex(t => t.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({
      error: "Resource Not Found",
      message: `Task with ID '${id}' does not exist.`
    });
  }

  // Syntactic Validation of payload
  if (text !== undefined && (typeof text !== 'string' || text.trim() === '')) {
    return res.status(400).json({
      error: "Syntactic Validation Failed",
      message: "If provided, text must be a non-empty string."
    });
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({
      error: "Syntactic Validation Failed",
      message: "If provided, completed status must be a boolean."
    });
  }

  // Update fields
  if (text !== undefined) tasks[taskIndex].text = text.trim();
  if (completed !== undefined) tasks[taskIndex].completed = completed;

  if (writeTasks(tasks)) {
    res.status(200).json(tasks[taskIndex]);
  } else {
    res.status(500).json({ error: "Server Error", message: "Failed to persist task update." });
  }
});

// DELETE /api/tasks/:id: Remove a task
app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;

  const tasks = readTasks();
  const filteredTasks = tasks.filter(t => t.id !== id);

  if (tasks.length === filteredTasks.length) {
    return res.status(404).json({
      error: "Resource Not Found",
      message: `Task with ID '${id}' does not exist.`
    });
  }

  if (writeTasks(filteredTasks)) {
    // 204 No Content for successful deletion (REST best practice)
    res.status(204).send();
  } else {
    res.status(500).json({ error: "Server Error", message: "Failed to delete task from persistence." });
  }
});

// ============================================================================
// REST API ENDPOINTS: EMPATHY MAP NOTES
// ============================================================================

// GET /api/empathy-notes: Retrieve notes (supports filtering by ?persona=)
app.get('/api/empathy-notes', (req, res) => {
  const { persona } = req.query;
  let notes = readNotes();

  if (persona) {
    // Semantic validation on filter
    const validPersonas = ['intern', 'mobile', 'a11y'];
    if (!validPersonas.includes(persona)) {
      return res.status(400).json({
        error: "Semantic Validation Failed",
        message: `Query persona parameter must be one of: ${validPersonas.join(', ')}`
      });
    }
    notes = notes.filter(n => n.persona === persona);
  }

  res.status(200).json(notes);
});

// POST /api/empathy-notes: Create a new empathy map note (with strict Gatekeeper validations)
app.post('/api/empathy-notes', (req, res) => {
  const { persona, quadrant, text } = req.body;

  // Syntactic Checks
  if (!persona || !quadrant || !text) {
    return res.status(400).json({
      error: "Syntactic Validation Failed",
      message: "Request must include 'persona', 'quadrant', and 'text' fields."
    });
  }

  if (typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({
      error: "Syntactic Validation Failed",
      message: "Sticky note text content must be a non-empty string."
    });
  }

  // Semantic Checks against specific vocabularies
  const validPersonas = ['intern', 'mobile', 'a11y'];
  const validQuadrants = ['says', 'thinks', 'does', 'feels'];

  if (!validPersonas.includes(persona)) {
    return res.status(400).json({
      error: "Semantic Validation Failed",
      message: `Invalid persona: '${persona}'. Allowed values: ${validPersonas.join(', ')}`
    });
  }

  if (!validQuadrants.includes(quadrant)) {
    return res.status(400).json({
      error: "Semantic Validation Failed",
      message: `Invalid quadrant: '${quadrant}'. Allowed values: ${validQuadrants.join(', ')}`
    });
  }

  const notes = readNotes();

  // Prevent exact duplicates under same persona quadrant
  const isDuplicate = notes.some(n => 
    n.persona === persona && 
    n.quadrant === quadrant && 
    n.text.toLowerCase() === text.trim().toLowerCase()
  );

  if (isDuplicate) {
    return res.status(400).json({
      error: "Semantic Validation Failed",
      message: "This note has already been pinned to the board for this persona quadrant."
    });
  }

  const newNote = {
    id: 'note-' + Date.now(),
    persona,
    quadrant,
    text: text.trim()
  };

  notes.push(newNote);

  if (writeNotes(notes)) {
    res.status(201).json(newNote);
  } else {
    res.status(500).json({ error: "Server Error", message: "Failed to persist empathy note." });
  }
});

// DELETE /api/empathy-notes/:id: Delete an empathy note
app.delete('/api/empathy-notes/:id', (req, res) => {
  const { id } = req.params;

  const notes = readNotes();
  const filteredNotes = notes.filter(n => n.id !== id);

  if (notes.length === filteredNotes.length) {
    return res.status(404).json({
      error: "Resource Not Found",
      message: `Empathy note with ID '${id}' does not exist.`
    });
  }

  if (writeNotes(filteredNotes)) {
    res.status(204).send();
  } else {
    res.status(500).json({ error: "Server Error", message: "Failed to delete empathy note from persistence." });
  }
});

// ============================================================================
// SIMULATE ERROR TRIGGERS (Learning Opportunities)
// ============================================================================
app.get('/api/trigger-500', (req, res) => {
  res.status(500).json({
    error: "Internal Server Error",
    message: "This is a simulated 500 error triggered for client-side resilience testing."
  });
});

// ============================================================================
// BEAUTIFUL INTERACTIVE API DOCUMENTATION PAGE (Root /docs or /)
// ============================================================================
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>DecodeLabs: API Nervous System Documentation</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
      <style>
        :root {
          --color-mocha-deep: #2C1E16;
          --color-mocha-dark: #4A3525;
          --color-mocha-mid: #A5856F;
          --color-mocha-light: #C2AF9E;
          --color-cream: #FAF9F6;
          --color-white: #FFFFFF;
          --color-blue: #7CB9E8;
          --color-accent-teal: #78B1A0;
          --color-border: #E6E4DD;
          --border-radius: 12px;
          --font-family: 'Outfit', sans-serif;
          --font-mono: 'JetBrains Mono', monospace;
        }

        body {
          margin: 0;
          padding: 0;
          background-color: var(--color-cream);
          color: var(--color-mocha-deep);
          font-family: var(--font-family);
          line-height: 1.6;
        }

        header {
          background-color: var(--color-mocha-deep);
          color: var(--color-white);
          padding: 2.5rem 2rem;
          border-bottom: 4px solid var(--color-mocha-mid);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .header-title h1 {
          margin: 0;
          font-size: 2.2rem;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .header-title p {
          margin: 0.5rem 0 0 0;
          color: var(--color-mocha-light);
          font-size: 1.1rem;
        }

        .launch-btn {
          background-color: var(--color-mocha-mid);
          color: var(--color-white);
          padding: 0.8rem 1.5rem;
          border-radius: var(--border-radius);
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
          border: 1px solid var(--color-mocha-light);
        }

        .launch-btn:hover {
          background-color: var(--color-mocha-dark);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        .container {
          max-width: 1200px;
          margin: 2rem auto;
          padding: 0 1.5rem;
        }

        .grid-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        @media (min-width: 900px) {
          .grid-layout {
            grid-template-columns: 3fr 1fr;
          }
        }

        .card {
          background-color: var(--color-white);
          border: 1px solid var(--color-border);
          border-radius: var(--border-radius);
          padding: 2rem;
          margin-bottom: 2rem;
          box-shadow: 0 4px 20px rgba(74, 53, 37, 0.03);
          transition: transform 0.2s ease;
        }

        .card:hover {
          transform: translateY(-2px);
        }

        h2 {
          color: var(--color-mocha-dark);
          border-bottom: 2px solid var(--color-border);
          padding-bottom: 0.5rem;
          margin-top: 0;
          font-size: 1.5rem;
        }

        .endpoint-block {
          border: 1px solid var(--color-border);
          border-radius: 8px;
          margin-bottom: 1.5rem;
          overflow: hidden;
        }

        .endpoint-header {
          display: flex;
          align-items: center;
          padding: 0.8rem 1.2rem;
          font-weight: 600;
          cursor: pointer;
          background-color: #fcfbfa;
        }

        .method {
          font-family: var(--font-mono);
          font-size: 0.85rem;
          padding: 0.25rem 0.6rem;
          border-radius: 4px;
          margin-right: 1rem;
          color: var(--color-white);
          width: 70px;
          text-align: center;
        }

        .method.get { background-color: var(--color-accent-teal); }
        .method.post { background-color: var(--color-blue); }
        .method.put { background-color: #D4A373; }
        .method.delete { background-color: #C36B6B; }

        .path {
          font-family: var(--font-mono);
          color: var(--color-mocha-deep);
          font-size: 0.95rem;
          flex-grow: 1;
        }

        .desc {
          font-size: 0.9rem;
          color: #6c5a4b;
        }

        .endpoint-details {
          padding: 1.2rem;
          border-top: 1px solid var(--color-border);
          background-color: #FAF9F6;
        }

        h4 {
          margin: 0.75rem 0 0.25rem 0;
          font-size: 0.95rem;
          color: var(--color-mocha-dark);
        }

        pre {
          background-color: var(--color-mocha-deep);
          color: var(--color-mocha-light);
          padding: 1rem;
          border-radius: 6px;
          overflow-x: auto;
          font-family: var(--font-mono);
          font-size: 0.85rem;
          margin: 0.5rem 0;
        }

        /* Playground Panel */
        .playground-select, .playground-input {
          padding: 0.6rem;
          border-radius: 6px;
          border: 1px solid var(--color-border);
          font-family: var(--font-family);
          width: 100%;
          box-sizing: border-box;
          margin-bottom: 1rem;
        }

        .playground-btn {
          background-color: var(--color-mocha-dark);
          color: var(--color-white);
          border: none;
          padding: 0.7rem 1.2rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-family: var(--font-family);
          transition: background-color 0.2s ease;
        }

        .playground-btn:hover {
          background-color: var(--color-mocha-deep);
        }

        .badge-status {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-weight: 600;
          margin-left: 0.5rem;
        }
        .status-2xx { background-color: #D1E7DD; color: #0F5132; }
        .status-4xx { background-color: #F8D7DA; color: #842029; }
        .status-5xx { background-color: #F5C2C7; color: #842029; }

        .spec-sidebar {
          position: sticky;
          top: 2rem;
        }

        .spec-item {
          display: flex;
          justify-content: space-between;
          padding: 0.6rem 0;
          border-bottom: 1px solid var(--color-border);
          font-size: 0.85rem;
        }

        .spec-label {
          color: var(--color-mocha-mid);
          font-weight: 600;
        }

        .spec-value {
          font-family: var(--font-mono);
          color: var(--color-mocha-deep);
        }
      </style>
    </head>
    <body>
      <header>
        <div class="header-title">
          <h1>Digital Craftsmanship API</h1>
          <p>DecodeLabs Industrial Onboarding Nervous System (Project 2)</p>
        </div>
        <a href="/app" class="launch-btn">Launch Application Hub</a>
      </header>

      <div class="container">
        <div class="grid-layout">
          <!-- Documentation Main -->
          <div>
            <section class="card">
              <h2>Overview</h2>
              <p>Welcome, Intern! This API serves as the centralized computing core for the onboarding application. It manages tasks checkpoints and coordinates the empathy research stickies database using RESTful resource names and proper HTTP status code structures.</p>
              <p>Every response is serialized in <code>application/json</code> formats. Data checks validate all payloads at both syntactic (format) and semantic (logical check) layers before writing to our persistent state guides.</p>
            </section>

            <section class="card">
              <h2>1. Checklist Tasks Resource</h2>
              <p>Manage onboarding milestone objects. Data is stored in <code>data/tasks.json</code>.</p>

              <!-- GET Tasks -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method get">GET</span>
                  <span class="path">/api/tasks</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Retrieves the complete list of tasks.</p>
                  <h4>Response body sample (200 OK)</h4>
                  <pre>[\n  {\n    "id": "task-research",\n    "text": "Conduct user research & construct Empathy Map (Pillar 1)",\n    "completed": false\n  }\n]</pre>
                </div>
              </div>

              <!-- POST Tasks -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method post">POST</span>
                  <span class="path">/api/tasks</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Creates a new onboarding milestone task.</p>
                  <h4>Request payload guidelines</h4>
                  <pre>{\n  "text": "New layout design checklist item"\n}</pre>
                  <h4>Response body sample (201 Created)</h4>
                  <pre>{\n  "id": "task-171928373192",\n  "text": "New layout design checklist item",\n  "completed": false\n}</pre>
                </div>
              </div>

              <!-- PUT Tasks -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method put">PUT</span>
                  <span class="path">/api/tasks/:id</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Updates fields on a specific task resource by ID.</p>
                  <h4>Request payload guidelines</h4>
                  <pre>{\n  "text": "Updated task description text",\n  "completed": true\n}</pre>
                  <h4>Response body sample (200 OK)</h4>
                  <pre>{\n  "id": "task-research",\n  "text": "Updated task description text",\n  "completed": true\n}</pre>
                </div>
              </div>

              <!-- DELETE Tasks -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method delete">DELETE</span>
                  <span class="path">/api/tasks/:id</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Deletes the task from persistence.</p>
                  <h4>Response (204 No Content)</h4>
                  <p class="desc">Empty body returning no content.</p>
                </div>
              </div>
            </section>

            <section class="card">
              <h2>2. Empathy Map Notes Resource</h2>
              <p>Manage sticky notes pinned to the empathy research quadrants. Data is stored in <code>data/empathy_notes.json</code>.</p>

              <!-- GET Notes -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method get">GET</span>
                  <span class="path">/api/empathy-notes?persona={persona}</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Retrieves sticky notes. Optional query parameter filters by persona (<code>intern</code>, <code>mobile</code>, <code>a11y</code>).</p>
                  <h4>Response body sample (200 OK)</h4>
                  <pre>[\n  {\n    "id": "note-1719283749",\n    "persona": "intern",\n    "quadrant": "says",\n    "text": "I want to master web layouts without relying on heavy frameworks."\n  }\n]</pre>
                </div>
              </div>

              <!-- POST Notes -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method post">POST</span>
                  <span class="path">/api/empathy-notes</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Pins a new research sticky note to the empathy board. Both persona and quadrant values are strictly checked.</p>
                  <h4>Request payload guidelines</h4>
                  <pre>{\n  "persona": "intern",\n  "quadrant": "says",\n  "text": "Writes semantic layout components"\n}</pre>
                  <h4>Response body sample (201 Created)</h4>
                  <pre>{\n  "id": "note-1719283811",\n  "persona": "intern",\n  "quadrant": "says",\n  "text": "Writes semantic layout components"\n}</pre>
                </div>
              </div>

              <!-- DELETE Notes -->
              <div class="endpoint-block">
                <div class="endpoint-header">
                  <span class="method delete">DELETE</span>
                  <span class="path">/api/empathy-notes/:id</span>
                </div>
                <div class="endpoint-details">
                  <p class="desc">Removes a sticky note from the research mapping quadrants.</p>
                  <h4>Response (204 No Content)</h4>
                  <p class="desc">Empty body returning no content.</p>
                </div>
              </div>
            </section>
          </div>

          <!-- Documentation Sidebar / Playground -->
          <div class="spec-sidebar">
            <section class="card">
              <h2>API Status</h2>
              <div class="spec-item"><span class="spec-label">Service:</span><span class="spec-value" style="color:var(--color-accent-teal); font-weight:600;">ACTIVE</span></div>
              <div class="spec-item"><span class="spec-label">Environment:</span><span class="spec-value">development</span></div>
              <div class="spec-item"><span class="spec-label">Default Latency:</span><span class="spec-value">150ms</span></div>
              <div class="spec-item"><span class="spec-label">DB Portability:</span><span class="spec-value">Flat JSON files</span></div>
            </section>

            <section class="card">
              <h2>Resilience Testing</h2>
              <p class="desc">Test your client-side error boundaries by triggering simulated server conditions.</p>
              <div style="display:flex; flex-direction:column; gap: 8px;">
                <button class="playground-btn" style="background-color:#c36b6b;" onclick="testResilience('/api/trigger-500')">Trigger 500 Internal Error</button>
                <button class="playground-btn" style="background-color:#d4a373;" onclick="testResilience('/api/nonexistent')">Trigger 404 Route</button>
              </div>
              <div id="resilience-output-container" style="display:none; margin-top: 1rem;">
                <h4>Server Return: <span id="resilience-status" class="badge-status">500</span></h4>
                <pre style="margin:0; font-size:0.75rem;" id="resilience-code"></pre>
              </div>
            </section>
          </div>
        </div>
      </div>

      <script>
        function testResilience(url) {
          const container = document.getElementById('resilience-output-container');
          const codeEl = document.getElementById('resilience-code');
          const statusEl = document.getElementById('resilience-status');

          fetch(url)
            .then(async res => {
              statusEl.textContent = res.status;
              statusEl.className = 'badge-status ' + (res.status >= 500 ? 'status-5xx' : 'status-4xx');
              const text = await res.text();
              try {
                codeEl.textContent = JSON.stringify(JSON.parse(text), null, 2);
              } catch(e) {
                codeEl.textContent = text || 'Empty Body';
              }
              container.style.display = 'block';
            })
            .catch(err => {
              statusEl.textContent = 'Connection Error';
              statusEl.className = 'badge-status status-5xx';
              codeEl.textContent = err.toString();
              container.style.display = 'block';
            });
        }
      </script>
    </body>
    </html>
  `);
});

// Start listening
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`DecodeLabs Backend Active on: http://localhost:${PORT}`);
  console.log(`Static App Frontend Route:  http://localhost:${PORT}/app`);
  console.log(`====================================================`);
});
