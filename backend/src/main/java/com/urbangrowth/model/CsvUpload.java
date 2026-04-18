package com.urbangrowth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import org.springframework.data.mongodb.core.mapping.Field;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "csv_uploads")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CsvUpload {
    @Id
    private String id;

    @DocumentReference
    private User user;

    private String filename;

    @Field("rows_imported")
    private Integer rowsImported;

    private String status;

    @Field("error_message")
    private String errorMessage;

    @Field("uploaded_at")
    private LocalDateTime uploadedAt;
}
