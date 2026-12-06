package com.example.grade_tracker.model;

import jakarta.persistence.*;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String email;

    private double subject1;

    private double subject2;

    private double subject3;

    public Student() {
    }

    public Student(String name, String email,
                   double subject1, double subject2,
                   double subject3) {

        this.name = name;
        this.email = email;
        this.subject1 = subject1;
        this.subject2 = subject2;
        this.subject3 = subject3;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public double getSubject1() {
        return subject1;
    }

    public double getSubject2() {
        return subject2;
    }

    public double getSubject3() {
        return subject3;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setSubject1(double subject1) {
        this.subject1 = subject1;
    }

    public void setSubject2(double subject2) {
        this.subject2 = subject2;
    }

    public void setSubject3(double subject3) {
        this.subject3 = subject3;
    }

    public double getAverage() {
        return (subject1 + subject2 + subject3) / 3.0;
    }

    public double getHighest() {
        return Math.max(subject1,
                Math.max(subject2, subject3));
    }

    public double getLowest() {
        return Math.min(subject1,
                Math.min(subject2, subject3));
    }

    public String getGrade() {

        double average = getAverage();

        if (average >= 90) return "A+";
        if (average >= 80) return "A";
        if (average >= 70) return "B";
        if (average >= 60) return "C";
        if (average >= 50) return "D";

        return "F";
    }
}