package com.urbangrowth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Field;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "zones")
@CompoundIndex(name = "city_area_idx", def = "{'city': 1, 'area': 1}", unique = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Zone {
    @Id
    private String id;

    private String city;

    private String area;

    private BigDecimal latitude;

    private BigDecimal longitude;

    @Field("property_type")
    private String propertyType;

    @Field("buy_price")
    private BigDecimal buyPrice;

    @Field("rent_price")
    private BigDecimal rentPrice;

    private Integer listings;

    @Field("under_construction")
    private Integer underConstruction;

    @Field("ready_to_move")
    private Integer readyToMove;

    @Field("builder_activity")
    private String builderActivity;

    @Field("search_demand")
    private Integer demandScore;

    @Field("price_trend_12m")
    private BigDecimal priceTrend12m;

    @Field("price_trend_24m")
    private BigDecimal priceTrend24m;

    @Field("new_road_score")
    private BigDecimal newRoadScore;

    @Field("infra_score")
    private BigDecimal infraScore;

    @Field("growth_score")
    private BigDecimal growthScore;

    @Field("risk_score")
    private BigDecimal riskScore;

    private String classification;

    @Field("forecast_24m")
    private BigDecimal forecast24m;

    @Field("forecast_60m")
    private BigDecimal forecast60m;

    @Field("rental_yield")
    private BigDecimal rentalYield;

    @Field("distance_metro")
    private BigDecimal distanceMetro;

    @Field("distance_airport")
    private BigDecimal distanceAirport;

    @Field("distance_highway")
    private BigDecimal distanceHighway;

    @Field("data_source")
    private String dataSource;

    @Field("last_scored_at")
    private LocalDateTime lastScoredAt;

    @Field("created_at")
    private LocalDateTime createdAt;

    @Field("updated_at")
    private LocalDateTime updatedAt;
}
