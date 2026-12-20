resource "aws_s3_bucket" "partner_exports" {
  bucket_prefix = "${var.name}-partner-exports-"
}

resource "aws_s3_bucket_ownership_controls" "partner_exports" {
  bucket = aws_s3_bucket.partner_exports.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "partner_exports" {
  bucket                  = aws_s3_bucket.partner_exports.id
  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_lifecycle_configuration" "partner_exports" {
  bucket = aws_s3_bucket.partner_exports.id

  rule {
    id     = "expire-exports"
    status = "Enabled"

    filter {
      prefix = "exports/"
    }

    expiration {
      days = 30
    }
  }
}

data "aws_iam_policy_document" "partner_exports" {
  statement {
    sid       = "PartnerDownloads"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.partner_exports.arn}/exports/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }
  }
}

resource "aws_s3_bucket_policy" "partner_exports" {
  bucket     = aws_s3_bucket.partner_exports.id
  policy     = data.aws_iam_policy_document.partner_exports.json
  depends_on = [aws_s3_bucket_public_access_block.partner_exports]
}
