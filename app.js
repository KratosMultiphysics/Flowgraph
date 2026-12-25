import { fileURLToPath } from 'url';

import fs from 'fs';
import path from 'path';
import cors from 'cors';

import { generate_node_list } from './src/module_importer.js';
import { generate_widget_list } from './src/module_importer.js';

import express from 'express';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import config from 'config';

const port = config.get('port');
const app = express();

// App configuration
app.use(express.static(path.join(__dirname, 'public')));  // Use static public directory
app.use(express.json());                                  // Enable direct transfers of JSON for the backend
app.use(cors());                                          // Enable CORS

app.set('view engine', 'ejs');                            // Use ejs

// Routes
app.get('/', (req, res) => {
  res.render(
    'index.ejs',
    {
      'nodes': generate_node_list(),
      'widgets': generate_widget_list(),
    }
  );
});

// File transfer
app.post('/upload_json', (req, res) => {
  const problem_dir = (config.has('working_dir') && config.get('working_dir')) || './simulations';
  try {
    fs.mkdirSync(problem_dir, { recursive: true });
    const payload = req.body;
    if (payload && payload.project_parameters && typeof payload.project_parameters === 'object') {
      fs.writeFileSync(
        path.join(problem_dir, 'ProjectParameters.json'),
        JSON.stringify(payload.project_parameters, null, 2)
      );
      if (payload.materials && typeof payload.materials === 'object') {
        for (const [filename, content] of Object.entries(payload.materials)) {
          const safeName = path.basename(filename.endsWith('.json') ? filename : `${filename}.json`);
          fs.writeFileSync(path.join(problem_dir, safeName), JSON.stringify(content, null, 2));
        }
      }
      if (typeof payload.main_kratos === 'string' && payload.main_kratos.length > 0) {
        fs.writeFileSync(path.join(problem_dir, 'MainKratos.py'), payload.main_kratos);
      }
    } else {
      fs.writeFileSync(
        path.join(problem_dir, 'ProjectParameters.json'),
        JSON.stringify(payload, null, 2)
      );
    }
    res.sendStatus(200);
  } catch (err) {
    console.error('Failed to write case files:', err);
    res.status(500).json({ error: String(err.message || err) });
  }
});

// Spawn simulation process and stream output
app.get('/run_simulation', (req, res) => {
  const kratos_root = process.env.KRATOS_ROOT || (config.has('kratos_root') ? config.get('kratos_root') : '');
  const working_dir = process.env.FLOWGRAPH_WORKING_DIR || (config.has('working_dir') && config.get('working_dir')) || './simulations';
  const python_binary = process.env.FLOWGRAPH_PYTHON || (config.has('python_binary') && config.get('python_binary')) || 'python3';

  fs.mkdirSync(working_dir, { recursive: true });

  const env = Object.assign({}, process.env);
  if (kratos_root) {
    env.LD_LIBRARY_PATH = env.LD_LIBRARY_PATH ? `${kratos_root}/libs:${env.LD_LIBRARY_PATH}` : `${kratos_root}/libs`;
    env.PYTHONPATH = env.PYTHONPATH ? `${kratos_root}:${env.PYTHONPATH}` : kratos_root;
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  const child = spawn(python_binary, ['MainKratos.py'], { env, cwd: working_dir });

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (data) => {
    res.write(data);
  });

  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (data) => {
    res.write(data);
  });

  child.on('error', (err) => {
    res.write(`\n[FlowGraph] Failed to launch simulation: ${err.message}\n`);
    res.end();
  });

  child.on('close', (code) => {
    res.write(`\n[FlowGraph] Simulation exited with code ${code}\n`);
    res.end();
  });
});

// Start server
app.listen(port, () => {
  console.log(`Flowgraph is running on http://localhost:${port}`);
});