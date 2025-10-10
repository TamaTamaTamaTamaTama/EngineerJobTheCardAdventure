namespace backend.Models
{
    public class ServiceResult
    {
        public bool Succeeded { get; set; }
        public string[] Errors { get; set; } = Array.Empty<string>();

        public static ServiceResult Success() => new ServiceResult { Succeeded = true };
        public static ServiceResult Failure(params string[] errors) => new ServiceResult { Succeeded = false, Errors = errors };
    }

    public class ServiceResult<T> : ServiceResult
    {
        public T? Data { get; set; }

        public static ServiceResult<T> Success(T data) => new ServiceResult<T> { Succeeded = true, Data = data };
        public new static ServiceResult<T> Failure(params string[] errors) => new ServiceResult<T> { Succeeded = false, Errors = errors };
    }
}