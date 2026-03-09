package com.eservices.events.case_;

import com.eservices.events.BaseEvent;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.UUID;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CaseSubmittedEvent extends BaseEvent {
    private UUID caseId;
    private String referenceNumber;
    private UUID serviceDefinitionId;
    private UUID applicantId;
}
