package com.skillswap;
import jakarta.persistence.*;
@Entity @Table(name = "skills")
public class Skill {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String name, category, description;
  public Long getId() { return id; }
  public String getName() { return name; }
  public String getCategory() { return category; }
  public String getDescription() { return description; }
}
