package com.smart.app.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExternalBankAdvisoryService {

    private static final String EXTERNAL_API_URL = "https://bank-advisory-external-api.onrender.com";
    private final RestTemplate restTemplate = new RestTemplate();

    public List<Map<String, Object>> fetchExternalAdvisories() {
        try {
            Map<String, Object> response = restTemplate.getForObject(EXTERNAL_API_URL + "/api/advisories", Map.class);
            return response != null ? (List<Map<String, Object>>) response.get("data") : List.of();
        } catch (RestClientException e) {
            return List.of();
        }
    }

    public List<Map<String, Object>> fetchExternalAgents() {
        try {
            Map<String, Object> response = restTemplate.getForObject(EXTERNAL_API_URL + "/api/agents", Map.class);
            return response != null ? (List<Map<String, Object>>) response.get("data") : List.of();
        } catch (RestClientException e) {
            return List.of();
        }
    }

    public List<Map<String, Object>> fetchExternalBanks() {
        try {
            Map<String, Object> response = restTemplate.getForObject(EXTERNAL_API_URL + "/api/banks", Map.class);
            return response != null ? (List<Map<String, Object>>) response.get("data") : List.of();
        } catch (RestClientException e) {
            return List.of();
        }
    }

    public List<Map<String, Object>> fetchExternalAgentsByBank(String bankName) {
        try {
            List<Map<String, Object>> agents = fetchExternalAgents();
            return agents.stream()
                .filter(agent -> {
                    String agentBank = (String) agent.get("bankName");
                    return agentBank != null && agentBank.toLowerCase().contains(bankName.toLowerCase());
                })
                .collect(Collectors.toList());
        } catch (Exception e) {
            return List.of();
        }
    }
}
