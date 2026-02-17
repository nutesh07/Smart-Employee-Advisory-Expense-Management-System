package com.smart.app.controller;

import com.smart.app.service.ExternalBankAdvisoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/bank-recommendations")
@RequiredArgsConstructor
public class BankRecommendationController {

    private final ExternalBankAdvisoryService externalBankAdvisoryService;

    @PostMapping
    public ResponseEntity<List<Map<String, Object>>> getRecommendations(@RequestBody Map<String, Object> request) {
        Double salary = Double.valueOf(request.get("salary").toString());
        String accountType = request.get("accountType").toString();
        Boolean zeroBalance = Boolean.valueOf(request.get("zeroBalance").toString());

        List<Map<String, Object>> allBanks = externalBankAdvisoryService.fetchExternalBanks();
        List<Map<String, Object>> agents = externalBankAdvisoryService.fetchExternalAgents();
        
        List<Map<String, Object>> recommendations = allBanks.stream()
            .filter(bank -> {
                Object minBalanceObj = bank.get("minBalance");
                int minBalance = minBalanceObj instanceof Number ? ((Number) minBalanceObj).intValue() : 0;
                return !zeroBalance || minBalance == 0;
            })
            .map(bank -> {
                Map<String, Object> recommendation = new HashMap<>(bank);
                recommendation.put("accountType", accountType);
                
                String bankName = (String) bank.get("bankName");
                Optional<Map<String, Object>> matchingAgent = agents.stream()
                    .filter(agent -> bankName != null && bankName.equalsIgnoreCase((String) agent.get("bankName")))
                    .findFirst();
                
                matchingAgent.ifPresent(agent -> recommendation.put("agent", agent));
                
                return recommendation;
            })
            .collect(Collectors.toList());

        return ResponseEntity.ok(recommendations);
    }
}