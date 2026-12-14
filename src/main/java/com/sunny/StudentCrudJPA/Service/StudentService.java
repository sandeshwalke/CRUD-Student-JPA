package com.sunny.StudentCrudJPA.Service;

import com.sunny.StudentCrudJPA.Entity.Student;
import com.sunny.StudentCrudJPA.Repo.StudentRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StudentService 
{
    @Autowired
    StudentRepo studentRepo;

    // #1  Method to Insert new students       POST
    public Student saveStudent(Student student)

    {
        return studentRepo.save(student);
    }

    // #2  Method to show all students          GET
    public List<Student> getAllStudents()
    {
        List<Student> ls = studentRepo.findAll();
        return ls;
    }

    // #3  Method to get student by Id              GET
    public Student getStudentById(Integer id)
    {
        //  1st approach to getById using  .get() method
        return  studentRepo.findById(id).get();

        //  2nd approach to getById
       //return studentRepo.findById(id).orElse(new Student());

       //   3rd approach getById  using
        /**Optional<Student> byid  = studentRepo.findById(id);
            Student student = byid.get();
            return student;**/
    }

    // #4 Method to delete student by Id   DELETE
    public Student  deleteStudentById(Integer id)
    {
         Student student =  studentRepo.findById(id).get();
         studentRepo.deleteById(id);
         return student;
    }
    // #5 Method to update student partially by id       PATCH
    public Student updateStudentPartially(Integer id, Student student)
    {
        Student db = studentRepo.findById(id).orElseThrow(() -> new RuntimeException("Student not found!"));
        if (student.getAge() != null) db.setAge(student.getAge());
        if (student.getEmail() != null) db.setEmail(student.getEmail());
        if (student.getName() != null) db.setName(student.getName());
        if (student.getName() != null) db.setName(student.getName());

        return studentRepo.save(db);
    }

    // #6 Method to update student by id        PUT
    public Student updateStudent(Integer id, Student student)
    {
        Student db = studentRepo.findById(id).orElseThrow(() -> new RuntimeException("Student not found!"));
        db.setAge(student.getAge());
        db.setEmail(student.getEmail());
        db.setName(student.getName());
        return studentRepo.save(db);
    }
}


//        Optional<Student> studentbyid  = studentRepo.findById(id);
//        Student std = null;
//        if (studentbyid.isPresent())
//        {
//            Student dbstudent = studentbyid.get();
//            dbstudent.setAge(student.getAge());
//            dbstudent.setEmail(student.getEmail());
//            dbstudent.setName(student.getName());
//            std = studentRepo.save(dbstudent);
//        }
//        else
//        {
//            System.out.printf("data not present in db");
//        }
//       return std;
 //   }
