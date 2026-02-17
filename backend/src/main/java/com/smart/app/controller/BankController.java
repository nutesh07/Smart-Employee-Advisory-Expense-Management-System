package com.smart.app.controller;

import com.smart.app.model.*;
import com.smart.app.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/bank")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('BANK')")
@CrossOrigin(origins = "http://localhost:5173")
public class BankController {

    private final UserRepository userRepository;
    private final AdvisoryRepository advisoryRepository;
    private final BankAgentRepository bankAgentRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getBankDashboard(Authentication authentication) {
        User bank = userRepository.findByEmail(authentication.getName()).orElse(null);
        if (bank == null) return ResponseEntity.notFound().build();

        Map<String, Object> dashboard = new HashMap<>();
        
        long totalAdvisories = advisoryRepository.count();
        long totalAgents = bankAgentRepository.findByBankNameContainingIgnoreCase(bank.getBankName()).size();
        
        dashboard.put("totalAdvisories", totalAdvisories);
        dashboard.put("totalAgents", totalAgents);
        dashboard.put("activeUsers", 0);
        dashboard.put("pendingRequests", 0);
        dashboard.put("bankName", bank.getBankName());
        dashboard.put("ifscCode", bank.getIfscCode());
        dashboard.put("managerName", bank.getName());
        
        return ResponseEntity.ok(dashboard);
    }

    @GetMapping("/advisories")
    public ResponseEntity<List<Advisory>> getBankAdvisories() {
        List<Advisory> advisories = advisoryRepository.findAll();
        return ResponseEntity.ok(advisories);
    }

    @PostMapping("/advisories")
    public ResponseEntity<Advisory> createAdvisory(@RequestBody Advisory advisory) {
        Advisory saved = advisoryRepository.save(advisory);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/advisories/{id}")
    public ResponseEntity<Advisory> updateAdvisory(@PathVariable Long id, @RequestBody Advisory advisory) {
        Advisory existing = advisoryRepository.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        
        existing.setTitle(advisory.getTitle());
        existing.setDescription(advisory.getDescription());
        existing.setType(advisory.getType());
        existing.setLink(advisory.getLink());
        existing.setContactNumber(advisory.getContactNumber());
        
        Advisory updated = advisoryRepository.save(existing);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/advisories/{id}")
    public ResponseEntity<Map<String, String>> deleteAdvisory(@PathVariable Long id) {
        if (!advisoryRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        advisoryRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Advisory deleted successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/agents")
    public ResponseEntity<List<BankAgent>> getBankAgents(Authentication authentication) {
        User bank = userRepository.findByEmail(authentication.getName()).orElse(null);
        if (bank == null) return ResponseEntity.notFound().build();
        
        List<BankAgent> agents = bankAgentRepository.findByBankNameContainingIgnoreCase(bank.getBankName());
        return ResponseEntity.ok(agents);
    }

    @PostMapping("/agents")
    public ResponseEntity<BankAgent> createAgent(@RequestBody BankAgent agent, Authentication authentication) {
        User bank = userRepository.findByEmail(authentication.getName()).orElse(null);
        if (bank == null) return ResponseEntity.notFound().build();
        
        agent.setBankName(bank.getBankName());
        BankAgent saved = bankAgentRepository.save(agent);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/agents/{id}")
    public ResponseEntity<BankAgent> updateAgent(@PathVariable Long id, @RequestBody BankAgent agent) {
        BankAgent existing = bankAgentRepository.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        
        existing.setName(agent.getName());
        existing.setSpecialization(agent.getSpecialization());
        existing.setContactNumber(agent.getContactNumber());
        existing.setEmail(agent.getEmail());
        existing.setLocation(agent.getLocation());
        
        BankAgent updated = bankAgentRepository.save(existing);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/agents/{id}")
    public ResponseEntity<Map<String, String>> deleteAgent(@PathVariable Long id) {
        if (!bankAgentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        bankAgentRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Agent deleted successfully");
        return ResponseEntity.ok(response);
    }
}
