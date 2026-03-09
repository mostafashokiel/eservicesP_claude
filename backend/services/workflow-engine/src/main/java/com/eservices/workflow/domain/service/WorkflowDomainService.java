package com.eservices.workflow.domain.service;

import com.eservices.workflow.domain.model.WorkflowDefinition;
import com.eservices.workflow.domain.model.WorkflowDefinitionStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.xml.parsers.DocumentBuilderFactory;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

@Service
@Slf4j
public class WorkflowDomainService {

    public void validateBpmnXml(String bpmnXml) {
        if (bpmnXml == null || bpmnXml.isBlank()) {
            throw new IllegalArgumentException("BPMN XML must not be blank");
        }
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            factory.setNamespaceAware(true);
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
            factory.newDocumentBuilder().parse(new ByteArrayInputStream(bpmnXml.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid BPMN XML: " + e.getMessage(), e);
        }
    }

    public boolean canPublish(WorkflowDefinition definition) {
        if (definition.getStatus() != WorkflowDefinitionStatus.DRAFT) {
            log.warn("Cannot publish workflow definition {} - current status is {}", definition.getId(), definition.getStatus());
            return false;
        }
        if (definition.getBpmnXml() == null || definition.getBpmnXml().isBlank()) {
            log.warn("Cannot publish workflow definition {} - BPMN XML is empty", definition.getId());
            return false;
        }
        return true;
    }
}
