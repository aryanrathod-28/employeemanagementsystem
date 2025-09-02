using Dapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using EmployeeManagement.Models;

namespace EmployeeManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeesApiController : ControllerBase
    {
        private readonly IConfiguration _config;

        public EmployeesApiController(IConfiguration config)
        {
            _config = config;
        }

        private SqlConnection GetConnection()
            => new SqlConnection(_config.GetConnectionString("DefaultConnection"));

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            using var conn = GetConnection();
            var sql = @"SELECT e.Id, e.FirstName, e.LastName, e.Email, e.Phone, 
                               e.HireDate, e.Position, e.Salary, e.DepartmentId,
                               d.Name AS DepartmentName
                        FROM Employees e
                        INNER JOIN Departments d ON e.DepartmentId = d.Id";
            var result = await conn.QueryAsync<Employee>(sql);
            return Ok(result);
        }

        [HttpGet("departments")]
        public async Task<IActionResult> GetDepartments()
        {
            using var conn = GetConnection();
            var sql = "SELECT Id, Name FROM Departments";
            var result = await conn.QueryAsync<Department>(sql);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Add(Employee emp)
        {
            using var conn = GetConnection();
            var sql = @"INSERT INTO Employees (FirstName, LastName, Email, Phone, HireDate, Position, Salary, DepartmentId)
                        VALUES (@FirstName, @LastName, @Email, @Phone, @HireDate, @Position, @Salary, @DepartmentId);
                        SELECT CAST(SCOPE_IDENTITY() as int)";
            var id = await conn.ExecuteScalarAsync<int>(sql, emp);
            emp.Id = id;
            return Ok(emp);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Employee emp)
        {
            emp.Id = id;
            using var conn = GetConnection();
            var sql = @"UPDATE Employees SET FirstName=@FirstName, LastName=@LastName, Email=@Email, 
                        Phone=@Phone, HireDate=@HireDate, Position=@Position, Salary=@Salary, DepartmentId=@DepartmentId
                        WHERE Id=@Id";
            await conn.ExecuteAsync(sql, emp);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            using var conn = GetConnection();
            var sql = "DELETE FROM Employees WHERE Id=@id";
            await conn.ExecuteAsync(sql, new { id });
            return NoContent();
        }
    }
}
