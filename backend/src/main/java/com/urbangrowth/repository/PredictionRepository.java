package com.urbangrowth.repository;

import com.urbangrowth.model.Prediction;
import com.urbangrowth.model.Zone;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PredictionRepository extends MongoRepository<Prediction, String> {
    List<Prediction> findTop5ByZoneOrderByPredictedAtDesc(Zone zone);
    Optional<Prediction> findTopByOrderByPredictedAtDesc();
}
