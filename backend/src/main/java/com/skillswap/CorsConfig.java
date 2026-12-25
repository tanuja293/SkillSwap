package com.skillswap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class CorsConfig implements WebMvcConfigurer {
  @Value("${app.frontend-url}") private String origin;
  @Override public void addCorsMappings(CorsRegistry r) { r.addMapping("/api/**").allowedOrigins(origin).allowedMethods("GET", "POST"); }
}
