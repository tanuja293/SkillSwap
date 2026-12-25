package com.skillswap;
import java.util.List;
import org.springframework.stereotype.Service;
@Service
public class SkillSwapService {
  private final SkillRepository skills;
  private final SubmissionRepository submissions;
  public SkillSwapService(SkillRepository skills, SubmissionRepository submissions) { this.skills = skills; this.submissions = submissions; }
  public List<Skill> skills() { return skills.findAll(); }
  public Long save(SubmissionRequest r) {
    return submissions.save(new Submission(r.name().trim(), r.teach().trim(), r.learn().trim())).getId();
  }
}
