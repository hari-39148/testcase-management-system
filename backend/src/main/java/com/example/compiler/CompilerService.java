package com.example.compiler;

import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class CompilerService {

    public Map<String, String> executeCode(String language, String code, String input) {
        Map<String, String> result = new HashMap<>();
        long startTime = System.currentTimeMillis();

        String folderName = UUID.randomUUID().toString();
        Path tempDir = null;

        try {
            tempDir = Files.createTempDirectory(folderName);
            String fileName = getFileName(language);
            Path filePath = tempDir.resolve(fileName);
            Files.writeString(filePath, code);

            if (!input.isEmpty()) {
                Files.writeString(tempDir.resolve("input.txt"), input);
            }

            ProcessBuilder pb = getDockerProcessBuilder(language, tempDir.toAbsolutePath().toString(), fileName);
            Process process = pb.start();

            boolean finished = process.waitFor(5, TimeUnit.SECONDS);

            if (finished) {
                String output = readStream(process.getInputStream());
                String error = readStream(process.getErrorStream());
                result.put("output", output);
                result.put("error", error);
            } else {
                process.destroyForcibly();
                result.put("error", "Execution timed out");
            }

        } catch (Exception e) {
            result.put("error", "Internal Server Error: " + e.getMessage());
        } finally {
            // Cleanup temp directory
            if (tempDir != null) {
                deleteDirectory(tempDir.toFile());
            }
        }

        long endTime = System.currentTimeMillis();
        result.put("executionTime", (endTime - startTime) + "ms");

        return result;
    }

    private String getFileName(String language) {
        switch (language.toLowerCase()) {
            case "java": return "Main.java";
            case "python": return "script.py";
            case "cpp": return "main.cpp";
            default: return "file.txt";
        }
    }

    private ProcessBuilder getDockerProcessBuilder(String language, String hostPath, String fileName) {
        // Updated to mount volume correctly.
        // hostPath must be absolute.  Using Docker to run the code.
        // Assuming images: openjdk:17-alpine, python:3.9-alpine, gcc:latest
        
        String dockerImage;
        String command;

        switch (language.toLowerCase()) {
            case "java":
                dockerImage = "openjdk:17-alpine";
                command = "javac Main.java && java Main < input.txt"; // simplified
                if (!new File(hostPath + "/input.txt").exists()) {
                     command = "javac Main.java && java Main";
                }
                break;
            case "python":
                dockerImage = "python:3.9-alpine";
                command = "python3 script.py < input.txt";
                if (!new File(hostPath + "/input.txt").exists()) {
                     command = "python3 script.py";
                }
                break;
            case "cpp":
                dockerImage = "gcc:latest";
                command = "g++ -o main main.cpp && ./main < input.txt";
                 if (!new File(hostPath + "/input.txt").exists()) {
                     command = "g++ -o main main.cpp && ./main";
                }
                break;
            default:
                throw new IllegalArgumentException("Unsupported language: " + language);
        }
        
        // Simpler implementation without Docker for now if Docker is tricky to assume on user machine without checks? 
        // User requested Docker. So I will use Docker.
        // Note: Docker binding requires absolute paths and correct permissions.
        // Windows paths might be tricky with Docker Desktop. 
        // I'll try a standard docker run command.
        
        // Workaround: If Docker setup is too complex for this environment blindly, I might suggest a fallback. 
        // But let's write the Docker command.
        
        // CAUTION: Mounting host paths in Docker on Windows can be tricky (e.g. /host_mnt/c/Users/...). 
        // I will use a simple implementation that assumes standard Docker Desktop setup.
        
        return new ProcessBuilder(
                "docker", "run", "--rm",
                "-v", hostPath + ":/app",
                "-w", "/app",
                "--memory", "100m",
                "--cpus", "0.5",
                dockerImage,
                "sh", "-c", command
        );
    }

    private String readStream(InputStream stream) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(stream));
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            sb.append(line).append("\n");
        }
        return sb.toString();
    }

    private void deleteDirectory(File directoryToBeDeleted) {
        File[] allContents = directoryToBeDeleted.listFiles();
        if (allContents != null) {
            for (File file : allContents) {
                deleteDirectory(file);
            }
        }
        directoryToBeDeleted.delete();
    }
}
