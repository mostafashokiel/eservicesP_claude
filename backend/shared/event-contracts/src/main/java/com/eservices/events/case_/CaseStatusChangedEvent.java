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
public class CaseStatusChangedEvent extends BaseEvent {
    private UUID caseId;
    private String referenceNumber;
    private String previousStatus;
    private String newStatus;
    private UUID actorId;
    private String reason;
}
