const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const os = require('os');

exports.runCode = async (req, res) => {
    const { language, code, input = "" } = req.body;
    const folderName = uuidv4();
    const tempDir = path.join(os.tmpdir(), folderName);

    try {
        await fs.mkdir(tempDir);
        const fileName = getFileName(language);
        await fs.writeFile(path.join(tempDir, fileName), code);

        if (input) {
            await fs.writeFile(path.join(tempDir, 'input.txt'), input);
        }

        const { dockerImage, command } = getDockerConfig(language, tempDir);

        const dockerCmd = `docker run --rm -v "${tempDir}:/app" -w /app --memory 100m --cpus 0.5 ${dockerImage} sh -c "${command}"`;

        exec(dockerCmd, async (error, stdout, stderr) => {
            // Cleanup
            await fs.rm(tempDir, { recursive: true, force: true });

            if (error && !stderr) {
                return res.json({ error: "Execution timed out or failed", details: error.message });
            }

            res.json({
                output: stdout,
                error: stderr
            });
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

function getFileName(lang) {
    switch (lang.toLowerCase()) {
        case 'java': return 'Main.java';
        case 'python': return 'script.py';
        case 'cpp': return 'main.cpp';
        default: return 'file.txt';
    }
}

function getDockerConfig(lang, tempPath) {
    switch (lang.toLowerCase()) {
        case 'java':
            return {
                dockerImage: 'openjdk:17-alpine',
                command: 'javac Main.java && java Main' + (inputExists(tempPath) ? ' < input.txt' : '')
            };
        case 'python':
            return {
                dockerImage: 'python:3.9-alpine',
                command: 'python3 script.py' + (inputExists(tempPath) ? ' < input.txt' : '')
            };
        case 'cpp':
            return {
                dockerImage: 'gcc:latest',
                command: 'g++ -o main main.cpp && ./main' + (inputExists(tempPath) ? ' < input.txt' : '')
            };
        default:
            throw new Error('Unsupported language');
    }
}

function inputExists(tempPath) {
    try {
        return require('fs').existsSync(path.join(tempPath, 'input.txt'));
    } catch {
        return false;
    }
}
