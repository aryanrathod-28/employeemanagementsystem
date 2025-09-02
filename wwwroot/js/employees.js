$(function () {
    const api = "/api/employeesapi";
    const modal = new bootstrap.Modal(document.getElementById('empModal'));
    const form = $("#empForm")[0];

    function loadEmployees() {
        $.get(api, function (list) {
            const $tb = $("#empTable tbody").empty();
            list.forEach(e => {
                $tb.append(`
          <tr data-id="${e.id}">
            <td>${e.firstName} ${e.lastName}</td>
            <td>${e.email}</td><td>${e.phone}</td>
            <td>${e.position}</td><td>${e.departmentName}</td>
            <td>${new Date(e.hireDate).toLocaleDateString()}</td>
            <td>$${e.salary}</td>
            <td>
              <button class="btn btn-sm btn-warning edit">Edit</button>
              <button class="btn btn-sm btn-danger delete">Delete</button>
            </td>
          </tr>`);
            });
        });
    }

    
    function loadDepartments() {
        $.get(api + "/departments", function (list) {
            const $dd = $("#DepartmentId").empty().append(`<option value="">Select</option>`);
            list.forEach(d => $dd.append(`<option value="${d.id}">${d.name}</option>`));
        });
    }

    
    $("#btnAdd").click(() => {
        form.reset();
        form.classList.remove("was-validated");
        $("#Id").val(0);
        modal.show();
    });

   
    $("#btnSave").click(() => {
        if (!form.checkValidity()) {
            form.classList.add("was-validated");
            return;
        }

        const emp = {
            Id: $("#Id").val(),
            FirstName: $("#FirstName").val(),
            LastName: $("#LastName").val(),
            Email: $("#Email").val(),
            Phone: $("#Phone").val(),
            Position: $("#Position").val(),
            HireDate: $("#HireDate").val(),
            Salary: parseFloat($("#Salary").val() || 0),
            DepartmentId: $("#DepartmentId").val()
        };

        if (emp.Id == 0) {
            $.post({ url: api, contentType: "application/json", data: JSON.stringify(emp) })
                .done(() => { modal.hide(); loadEmployees(); });
        } else {
            $.ajax({ url: api + "/" + emp.Id, method: "PUT", contentType: "application/json", data: JSON.stringify(emp) })
                .done(() => { modal.hide(); loadEmployees(); });
        }
    });

    
    $("#empTable").on("click", ".edit", function () {
        const id = $(this).closest("tr").data("id");
        $.get(api, function (list) {
            const emp = list.find(e => e.id == id);
            for (let k in emp) $("#" + k).val(emp[k]);
            form.classList.remove("was-validated");
            modal.show();
        });
    });

    
    $("#empTable").on("click", ".delete", function () {
        if (!confirm("Delete employee?")) return;
        const id = $(this).closest("tr").data("id");
        $.ajax({ url: api + "/" + id, method: "DELETE" }).done(loadEmployees);
    });

    
    $("#empForm input, #empForm select").on("input blur", function () {
        if (this.checkValidity()) {
            $(this).removeClass("is-invalid").addClass("is-valid");
        } else {
            $(this).removeClass("is-valid").addClass("is-invalid");
        }
    });

    
    loadEmployees();
    loadDepartments();
});
