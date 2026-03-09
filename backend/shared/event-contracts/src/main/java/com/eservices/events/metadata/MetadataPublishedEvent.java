package com.eservices.events.metadata;

import com.eservices.events.BaseEvent;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.UUID;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class MetadataPublishedEvent extends BaseEvent {
    private UUID serviceDefinitionId;
    private int versionNumber;
    private String locale;
}
