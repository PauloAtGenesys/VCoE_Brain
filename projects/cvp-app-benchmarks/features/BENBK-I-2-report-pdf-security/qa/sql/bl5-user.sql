SELECT {User}.[Id] AS Id, {User}.[Name] AS Name FROM {User} WHERE {User}.[Id] IN (SELECT DISTINCT {BenchmarkTemplate}.[CreatedBy] FROM {BenchmarkTemplate})
