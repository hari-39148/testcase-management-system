package com.example.compiler;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/compiler")
@CrossOrigin(origins = "http://localhost:5173") // Allow frontend access
public class CompilerController {

    @Autowired
    private CompilerService compilerService;

    @PostMapping("/run")
    public Map<String, String> runCode(@RequestBody Map<String, String> request) {
        String language = request.get("language");
        String code = request.get("code");
        String input = request.getOrDefault("input", "");

        return compilerService.executeCode(language, code, input);
    }
}
