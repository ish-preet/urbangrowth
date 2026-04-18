package com.urbangrowth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Field;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "infrastructure_projects")
@CompoundIndex(name = "name_city_idx", def = "{'name': 1, 'city': 1}", unique = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InfrastructureProject {
    @Id
    private String id;

    private String name;

    private String type;

    private String status;

    private String city;

    private String budget;

    @Field("estimated_completion")
    private String estimatedCompletion;

    @Field("impact_level")
    private String impactLevel;

    private String description;

    @Field("source_name")
    private String sourceName;

    @Field("source_url")
    private String sourceUrl;

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;
}
