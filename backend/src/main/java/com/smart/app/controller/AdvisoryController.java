package com.smart.app.controller;

import com.smart.app.service.ExternalBankAdvisoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/advisory")
@RequiredArgsConstructor
public class AdvisoryController {

    private final ExternalBankAdvisoryService externalBankAdvisoryService;

    @GetMapping("/suggestions")
    public ResponseEntity<List<Map<String, Object>>> getAllSuggestions() {
        return ResponseEntity.ok(externalBankAdvisoryService.fetchExternalAdvisories());
    }

    @GetMapping("/agents")
    public ResponseEntity<List<Map<String, Object>>> getAllAgents() {
        return ResponseEntity.ok(externalBankAdvisoryService.fetchExternalAgents());
    }

    @GetMapping("/agents/{bankName}")
    public ResponseEntity<List<Map<String, Object>>> getAgentsByBank(@PathVariable String bankName) {
        return ResponseEntity.ok(externalBankAdvisoryService.fetchExternalAgentsByBank(bankName));
    }
}
