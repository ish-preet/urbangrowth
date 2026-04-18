package com.urbangrowth.repository;

import com.urbangrowth.model.CsvUpload;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface CsvUploadRepository extends MongoRepository<CsvUpload, String> {
    List<CsvUpload> findTop10ByOrderByUploadedAtDesc();
}
