package com.skillswap;
import jakarta.validation.constraints.*;
public record SubmissionRequest(
  @NotBlank @Size(min = 2, max = 60) String name,
  @NotBlank @Size(min = 2, max = 60) String teach,
  @NotBlank @Size(min = 2, max = 60) String learn) {}
