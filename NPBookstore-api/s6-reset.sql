-- =====================================================================
-- s6-reset.sql   Session 6: put the test data back (BED OCT26)
--
-- Open this file in SSMS or Azure Data Studio and click Execute.
-- Safe to run as many times as you like.
-- Run it:
--   * once at Checkpoint 0, before the first run of the Postman requests
--   * again before every re-run (after each checkpoint)
--   * again before you re-test Add a Copy
--
-- Keep this file OUTSIDE your project folder (for example in Downloads).
-- =====================================================================

USE NPBookstore;
GO

-- 1. The two seed copies that start available go back to 'D' (available).
--    (Request 10 rents copy 1 of 0099826704; this puts it back.)
UPDATE BookCopy SET Status = 'D'
  WHERE (ISBN = '0099826704' AND CopyNo = 1)
     OR (ISBN = '0099895102' AND CopyNo = 1);

-- 2. Remove every test book (ISBNs that start 00000000) and everything
--    hanging off it. Children first: BookCopy and BookAuthor, then Book.
--    This removes the POST test book 0000000005 (request 5), any copies
--    3 and 4 made by Add a Copy, and old test books from Labs 6 and 7.
DELETE FROM BookCopy   WHERE ISBN LIKE '00000000%';
DELETE FROM BookAuthor WHERE ISBN LIKE '00000000%';
DELETE FROM Book       WHERE ISBN LIKE '00000000%';

-- 3. Test book 0000000003 again, with exactly copies 1 and 2, both available.
--    (Requests 6 to 9 and the Add a Copy requests use it.)
INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat)
  VALUES ('0000000003', 'Copy Test Book', '2026', 1, NULL);
--    DateIn is set to today (midnight). Leaving it to the default GETDATE()
--    fails about half the time: smalldatetime rounds to the nearest minute,
--    so after :30 seconds it rounds into the future and breaks the
--    CHECK (DateIn <= GETDATE()).
INSERT INTO BookCopy (ISBN, CopyNo, RentalRate, Status, DateIn)
  VALUES ('0000000003', 1, 3.00, 'D', CAST(GETDATE() AS date)),
         ('0000000003', 2, 3.00, 'D', CAST(GETDATE() AS date));

-- 4. Look: you should see copy 1 of 0099826704 with Status D,
--    and test book 0000000003 with copies 1 and 2.
SELECT ISBN, CopyNo, RentalRate, Status
  FROM BookCopy
  WHERE (ISBN = '0099826704' AND CopyNo = 1) OR ISBN LIKE '00000000%'
  ORDER BY ISBN, CopyNo;
