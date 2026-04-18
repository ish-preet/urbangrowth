package com.urbangrowth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import org.springframework.data.mongodb.core.mapping.Field;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "predictions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Prediction {
    @Id
    private String id;

    @DocumentReference
    private Zone zone;

    @Field("model_version")
    private String modelVersion;

    @Field("growth_score")
    private BigDecimal growthScore;

    @Field("risk_score")
    private BigDecimal riskScore;

    private String classification;

    @Field("forecast_24m")
    private BigDecimal forecast24m;

    @Field("forecast_60m")
    private BigDecimal forecast60m;

    private BigDecimal confidence;

    @Field("features_used")
    private String featuresUsed;

    @Field("predicted_at")
    private LocalDateTime predictedAt;
}
