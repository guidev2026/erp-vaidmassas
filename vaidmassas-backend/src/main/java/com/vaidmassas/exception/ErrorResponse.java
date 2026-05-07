package com.vaidmassas.exception;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErrorResponse {

    private int status;
    private String message;
    private String traceId;
    private LocalDateTime timestamp;
    private List<String> errors;
    private String path;
}