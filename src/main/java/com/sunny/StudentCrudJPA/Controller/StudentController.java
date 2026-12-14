package com.sunny.StudentCrudJPA.Controller;

import com.sunny.StudentCrudJPA.Entity.Student;
import com.sunny.StudentCrudJPA.Service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("API/std")
public class    StudentController
{
    @Autowired  // using dependency of service class
    private StudentService service;

    @PostMapping("/save")
    public Student createStudent(@RequestBody  Student student)
    {
        return service.saveStudent(student);
    }
    @CrossOrigin(origins = "http://127.0.0.1:5500")
    @GetMapping("/all")
    public List<Student> fetchAllStudents()
    {
        return service.getAllStudents();
    }

    /**
     @GetMapping("/{id}")   // for @pathvariable ("/{id}")  curly braces are must
     // using @PathVariable   GET request with ID passed directly in the URL Example call → http://localhost:8080/API/student/5
     public Student getByID(@PathVariable Integer id)
    {
        return service.getStudentById(id);
    } **/


    @GetMapping("/id")   // for @requestparam id does not have curly braces
    //using @RequestParam GET request with ID passed as a Query Parameter in Post man param section
    // Example call → http://localhost:8080/API/student?id=5
            public Student getByID(@RequestParam Integer id)
       {
            return service.getStudentById(id);
       }

   @DeleteMapping("/delete")
   public Student del(@RequestParam Integer id)
   {
       return service.deleteStudentById(id);
   }

   @PutMapping("/{id}")
    public Student update(@PathVariable Integer id, @RequestBody Student student)
   {
       return service.updateStudent(id, student);
   }

    @PatchMapping("/{id}")
    public Student PartialUpdate(@PathVariable Integer id, @RequestBody Student student)
    {
        return service.updateStudentPartially(id, student);
    }








}
