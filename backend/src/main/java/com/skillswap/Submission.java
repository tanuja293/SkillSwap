package com.skillswap;
import jakarta.persistence.*;
@Entity @Table(name = "submissions")
public class Submission {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String name, teach, learn;
  protected Submission() {}
  public Submission(String name, String teach, String learn) { this.name = name; this.teach = teach; this.learn = learn; }
  public Long getId() { return id; }
}
