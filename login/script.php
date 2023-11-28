<?php
    
    if ($_SERVER["REQUEST_METHOD"] == "POST") {
      
      $vardas = htmlspecialchars($_POST['email']);
      $slaptazodis = htmlspecialchars($_POST['password']);

      $servername = "localhost";
      $username = "root";
      $password = "";
      $dbname = "users";
      
      // Create connection
      $conn = new mysqli($servername, $username, $password, $dbname);
      
      // Check connection
      if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
      }

      echo 'Connection succesful';

      $sql = "INSERT INTO `users` (`user_name`, `password`)
      VALUES ('$vardas', '$slaptazodis')";

        if ($conn->query($sql) === TRUE) {
            echo "New record created successfully";
        } else {
            echo "Error: " . $sql . "<br>" . $conn->error;
        }

    

$conn->close();
    };
     
    
    
?>