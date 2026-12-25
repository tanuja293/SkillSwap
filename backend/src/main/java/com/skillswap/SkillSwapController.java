package com.skillswap;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api")
public class SkillSwapController {
  private final SkillSwapService service;
  public SkillSwapController(SkillSwapService service) { this.service = service; }
  @GetMapping("/skills") public List<Skill> skills() { return service.skills(); }
  @PostMapping("/submissions") @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Long> create(@Valid @RequestBody SubmissionRequest request) { return Map.of("id", service.save(request)); }
}
