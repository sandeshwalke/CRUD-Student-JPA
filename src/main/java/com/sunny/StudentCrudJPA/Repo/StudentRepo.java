package com.sunny.StudentCrudJPA.Repo;

import com.sunny.StudentCrudJPA.Entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository  // just to represent repo optional to use this annotation
public interface StudentRepo extends JpaRepository<Student, Integer>
{

}
        /**
         * CrudRepository is outdated
         * JpaRepository implements CrudRepo internally
         * JpaRepository is a marker interface
         * At run time jvm give functionality to StudentRepo like methods  communicating with DB
         * provides ready-made methods  to perform CRUD
         * methods like save(), FindAll(), Delete()
         * additional features such as Paggination and sorting
         *
         *     JpaRepository <Table name , Primary key> must
         */

