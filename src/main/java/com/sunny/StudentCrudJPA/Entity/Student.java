package com.sunny.StudentCrudJPA.Entity;

import jakarta.persistence.*;
import org.springframework.stereotype.Component;

@Component
@Entity // connects the student class to table
@Table(name = "Students") // table created name Students
public class Student
{
    @Id // acts id as primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY )   // identity is a enum
    private int id;
    private String name;
    @Column(name = "Primary Email")  // to change the column name if variable name is not needed
    private String email;
    private Integer age;

    public Student ()
    {
    }
    public Student( String name, String email, Integer age)
    {
        // primary key : id is auto generated and handled by JPA automatically so won't be used into constructor
        this.name = name;
        this.email = email;
        this.age = age;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }
}
